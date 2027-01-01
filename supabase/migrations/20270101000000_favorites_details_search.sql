-- Favorites (FR-17), product details filled in by the seller (FR-19) and catalog filters in the database (FR-20).
-- Additive only: existing data is not changed and the previous version of the app keeps working.

-- ============================================================ 1. FAVORITES
create table public.favorites (
  user_id uuid not null references public.profiles (id) on delete cascade,
  product_id uuid not null references public.products (id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (user_id, product_id)
);
create index favorites_product_idx on public.favorites (product_id);

revoke all on public.favorites from anon, authenticated;
grant all on public.favorites to service_role;
grant select, delete, insert (user_id, product_id) on public.favorites to authenticated;

alter table public.favorites enable row level security;
create policy favorites_select on public.favorites for select to authenticated
  using (user_id = (select auth.uid()));
create policy favorites_insert on public.favorites for insert to authenticated
  with check (user_id = (select auth.uid()) and (select private.is_active_user()));
create policy favorites_delete on public.favorites for delete to authenticated
  using (user_id = (select auth.uid()));

-- ============================================================ 2. PRODUCT DETAILS
alter table public.products
  add column material varchar(60),
  add column care varchar(500),
  add column color varchar(30),
  add column motif varchar(60),
  add column sku varchar(30);
-- One store does not use the same SKU twice.
create unique index products_store_sku_idx on public.products (store_id, sku) where sku is not null;

-- ============================================================ 3. CATALOG
-- New columns go at the end, because "create or replace view" must not move the old ones.
create or replace view public.catalog_products with (security_invoker = true) as
select
  p.id, p.name, p.description, p.price, p.stock, p.sold_count, p.created_at,
  c.slug as category_slug, c.name as category_name,
  s.id as store_id, s.slug as store_slug, s.name as store_name,
  s.city, s.rating_avg, s.rating_count,
  (
    select pi.image_path from public.product_images pi
    where pi.product_id = p.id order by pi.is_primary desc, pi.sort_order limit 1
  ) as image_path,
  p.name || ' ' || coalesce(p.description, '') as search_text,
  p.material, p.care, p.color, p.motif, p.sku,
  -- The type of an item is the first word of its name.
  split_part(p.name, ' ', 1) as kind,
  p.stock = 0 as sold_out,
  array(
    select z.label::text from public.product_sizes z
    where z.product_id = p.id and z.stock > 0 order by z.sort_order
  ) as ready_sizes
from public.products p
join public.stores s on s.id = p.store_id
join public.categories c on c.id = p.category_id
where p.is_active and not p.is_blocked and s.status = 'aktif';

-- Choices offered by the filter panel for one category, or for all.
create function public.catalog_filter_options(p_category text default null) returns jsonb
language sql stable security invoker set search_path = '' as $$
  with shown as (
    select * from public.catalog_products where p_category is null or category_slug = p_category
  )
  select jsonb_build_object(
    'types', (
      select coalesce(jsonb_agg(jsonb_build_object('category', t.category_name, 'name', t.kind) order by t.category_id, t.kind), '[]')
      from (
        select distinct c.id as category_id, s.category_name, s.kind
        from shown s join public.categories c on c.slug = s.category_slug
      ) t),
    'stores', (
      select coalesce(jsonb_agg(jsonb_build_object('slug', t.store_slug, 'name', t.store_name) order by t.store_name), '[]')
      from (select distinct store_slug, store_name from shown) t),
    'sizes', (
      select coalesce(jsonb_agg(t.label order by t.position, t.label), '[]')
      from (
        select z.label, min(z.sort_order) as position
        from public.product_sizes z join shown s on s.id = z.product_id group by z.label
      ) t),
    'colors', (select coalesce(jsonb_agg(distinct color), '[]') from shown where color is not null),
    'motifs', (select coalesce(jsonb_agg(distinct motif), '[]') from shown where motif is not null)
  );
$$;
revoke execute on function public.catalog_filter_options(text) from public;
grant execute on function public.catalog_filter_options(text) to anon, authenticated;

-- ============================================================ 4. SAVE PRODUCT
drop function public.save_product(smallint, text, text, numeric, integer, text[], jsonb, uuid);

create function public.save_product(
  p_category_id smallint, p_name text, p_description text, p_price numeric, p_stock integer,
  p_image_paths text[], p_sizes jsonb default null, p_product_id uuid default null,
  -- NULL means leave as is, an empty string means clear.
  p_material text default null, p_care text default null, p_color text default null,
  p_motif text default null, p_sku text default null
) returns uuid
language plpgsql security definer set search_path = '' as $$
declare
  v_uid uuid := (select auth.uid());
  v_store_id uuid;
  v_id uuid := p_product_id;
  v_sized boolean := jsonb_typeof(p_sizes) = 'array' and jsonb_array_length(p_sizes) > 0;
begin
  if not private.is_active_user() then raise exception 'TIDAK_DIIZINKAN'; end if;
  select id into v_store_id from public.stores where owner_id = v_uid and status = 'aktif';
  if v_store_id is null then raise exception 'TOKO_BELUM_AKTIF'; end if;

  v_sized := coalesce(v_sized, false);
  if coalesce(btrim(p_name), '') = '' or p_price is null or (p_stock is null and not v_sized) then
    raise exception 'DATA_TIDAK_LENGKAP';
  end if;
  if coalesce(cardinality(p_image_paths), 0) = 0 then raise exception 'FOTO_WAJIB'; end if;
  if cardinality(p_image_paths) > 8 then raise exception 'FOTO_TERLALU_BANYAK'; end if;
  if v_sized and (select count(*) <> count(distinct lower(btrim(e ->> 'label'))) from jsonb_array_elements(p_sizes) e) then
    raise exception 'UKURAN_KEMBAR';
  end if;

  if v_id is not null then
    perform 1 from public.products where id = v_id and store_id = v_store_id for update;
    if not found then raise exception 'TIDAK_DITEMUKAN'; end if;
    -- Old orders keep their size, so stock could not return if this changed.
    if v_sized <> exists (select 1 from public.product_sizes where product_id = v_id) then
      raise exception 'UKURAN_TETAP';
    end if;
  end if;
  -- Only pictures in the own folder, or ones already attached to this product.
  if exists (
    select 1 from unnest(p_image_paths) as t (path)
    where t.path is null or (split_part(t.path, '/', 1) <> v_uid::text and not exists (
      select 1 from public.product_images pi where pi.product_id = v_id and pi.image_path = t.path))
  ) then raise exception 'TIDAK_DIIZINKAN'; end if;

  if v_id is null then
    insert into public.products (store_id, category_id, name, description, price, stock)
    values (v_store_id, p_category_id, btrim(p_name), nullif(btrim(p_description), ''), p_price,
            case when v_sized then 0 else p_stock end)
    returning id into v_id;
  else
    update public.products
    set category_id = p_category_id, name = btrim(p_name), description = nullif(btrim(p_description), ''),
        price = p_price, stock = case when v_sized then stock else p_stock end
    where id = v_id;
  end if;

  begin
    update public.products set
      material = case when p_material is null then material else nullif(btrim(p_material), '') end,
      care = case when p_care is null then care else nullif(btrim(p_care), '') end,
      color = case when p_color is null then color else nullif(btrim(p_color), '') end,
      motif = case when p_motif is null then motif else nullif(btrim(p_motif), '') end,
      sku = case when p_sku is null then sku else nullif(upper(btrim(p_sku)), '') end
    where id = v_id;
  exception when unique_violation then
    raise exception 'SKU_DIPAKAI';
  end;

  if v_sized then
    insert into public.product_sizes (product_id, label, stock, sort_order)
    select v_id, btrim(e.item ->> 'label'), (e.item ->> 'stock')::integer, (e.ord - 1)::smallint
    from jsonb_array_elements(p_sizes) with ordinality as e (item, ord)
    on conflict (product_id, label) do update set stock = excluded.stock, sort_order = excluded.sort_order;
    delete from public.product_sizes z
    where z.product_id = v_id
      and z.label not in (select btrim(e ->> 'label') from jsonb_array_elements(p_sizes) e);
  end if;

  delete from public.product_images where product_id = v_id;
  insert into public.product_images (product_id, image_path, is_primary, sort_order)
  select v_id, t.path, t.ord = 1, (t.ord - 1)::smallint
  from unnest(p_image_paths) with ordinality as t (path, ord);
  return v_id;
end;
$$;

revoke execute on function public.save_product(smallint, text, text, numeric, integer, text[], jsonb, uuid, text, text, text, text, text) from public, anon, authenticated;
grant execute on function public.save_product(smallint, text, text, numeric, integer, text[], jsonb, uuid, text, text, text, text, text) to authenticated;
