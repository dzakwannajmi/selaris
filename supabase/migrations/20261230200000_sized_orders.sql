-- Sizes in the cart and in orders, payment channels, and saving sized products
-- (FR-07, FR-08, FR-09, FR-11, FR-12, FR-18).
-- cart_items, orders and order_items were still empty when this migration was written.

-- ============================================================ 1. COLUMNS
-- An empty string means the product has no size.
alter table public.cart_items add column size_label varchar(20) not null default '';
alter table public.cart_items drop constraint cart_items_user_id_product_id_key;
alter table public.cart_items add constraint cart_items_one_row_per_size unique (user_id, product_id, size_label);

alter table public.order_items add column size_label varchar(20) not null default '';

-- payment_method stays and is derived from the chosen channel.
alter table public.orders add column payment_channel varchar(20) not null;
alter table public.orders add constraint orders_payment_channel_check check (
  (payment_method = 'transfer_bank' and payment_channel in ('bca', 'bni', 'bri', 'mandiri'))
  or (payment_method = 'dompet_digital' and payment_channel in ('dana', 'shopeepay'))
);

grant insert (size_label) on public.cart_items to authenticated;

-- ============================================================ 2. CART
-- SECURITY INVOKER: cart RLS still applies. Adding the same item again raises its quantity.
create function public.add_to_cart(p_product_id uuid, p_size_label text default '', p_quantity integer default 1)
returns integer
language plpgsql security invoker set search_path = '' as $$
declare
  v_size text := btrim(coalesce(p_size_label, ''));
  v_store_id uuid;
  v_stock integer;
  v_total integer;
begin
  if not private.is_active_user() then raise exception 'TIDAK_DIIZINKAN'; end if;
  if coalesce(p_quantity, 0) < 1 then raise exception 'DATA_TIDAK_LENGKAP'; end if;
  select cp.store_id, cp.stock into v_store_id, v_stock from public.catalog_products cp where cp.id = p_product_id;
  if not found then raise exception 'TIDAK_DITEMUKAN'; end if;
  if private.owns_store(v_store_id) then raise exception 'PRODUK_SENDIRI'; end if;

  if exists (select 1 from public.product_sizes z where z.product_id = p_product_id) then
    select z.stock into v_stock from public.product_sizes z where z.product_id = p_product_id and z.label = v_size;
    if not found then raise exception 'UKURAN_WAJIB'; end if;
  else
    v_size := '';
  end if;

  insert into public.cart_items as ci (user_id, product_id, size_label, quantity)
  values ((select auth.uid()), p_product_id, v_size, p_quantity)
  on conflict (user_id, product_id, size_label) do update set quantity = ci.quantity + excluded.quantity
  returning ci.quantity into v_total;
  if v_total > v_stock then raise exception 'STOK_TIDAK_CUKUP'; end if;
  return v_total;
end;
$$;

-- ============================================================ 3. CHECKOUT
-- Same as the first version, plus size and payment channel.
drop function public.checkout(text, text, text, text, text, numeric);
create function public.checkout(
  p_recipient_name text, p_recipient_phone text, p_shipping_address text,
  p_payment_channel text, p_notes text default null, p_expected_total numeric default null
) returns table (order_id uuid, order_code text, store_id uuid, total_amount numeric)
language plpgsql security definer set search_path = '' as $$
declare
  v_uid uuid := (select auth.uid());
  v_method text := case
    when p_payment_channel in ('bca', 'bni', 'bri', 'mandiri') then 'transfer_bank'
    when p_payment_channel in ('dana', 'shopeepay') then 'dompet_digital'
  end;
  v_cart uuid[];
  v_problems jsonb;
  v_store record;
  v_order_id uuid;
  v_code text;
  v_grand_total numeric := 0;
begin
  if not private.is_active_user() then raise exception 'TIDAK_DIIZINKAN'; end if;
  if coalesce(btrim(p_recipient_name), '') = '' or coalesce(btrim(p_recipient_phone), '') = ''
     or coalesce(btrim(p_shipping_address), '') = '' or v_method is null then
    raise exception 'DATA_TIDAK_LENGKAP';
  end if;

  select array_agg(t.id) into v_cart
  from (select ci.id from public.cart_items ci where ci.user_id = v_uid order by ci.id for update) t;
  if v_cart is null then raise exception 'KERANJANG_KOSONG'; end if;

  -- Lock products in a fixed order so two concurrent checkouts cannot deadlock. Size stock only changes
  -- through functions that lock the product first, so it is protected too.
  perform 1 from public.products p
  where p.id in (select ci.product_id from public.cart_items ci where ci.id = any (v_cart))
  order by p.id for update;

  select jsonb_agg(jsonb_build_object(
    'product_id', c.product_id, 'size', c.size_label, 'name', c.name,
    'requested', c.quantity, 'available', c.available) order by c.name, c.size_label)
  into v_problems
  from (
    select ci.product_id, ci.size_label, ci.quantity, p.name,
      case
        when not p.is_active or p.is_blocked or s.status <> 'aktif' or s.owner_id = v_uid then 0
        when exists (select 1 from public.product_sizes z where z.product_id = p.id) then coalesce((
          select z.stock from public.product_sizes z where z.product_id = p.id and z.label = ci.size_label), 0)
        when ci.size_label = '' then p.stock
        else 0
      end as available
    from public.cart_items ci
    join public.products p on p.id = ci.product_id
    join public.stores s on s.id = p.store_id
    where ci.id = any (v_cart)
  ) c
  where c.available < c.quantity;
  if v_problems is not null then
    raise exception 'STOK_TIDAK_CUKUP' using detail = v_problems::text;
  end if;

  for v_store in
    select s.id, s.shipping_fee, s.payment_info, sum(p.price * ci.quantity) as items_total
    from public.cart_items ci
    join public.products p on p.id = ci.product_id
    join public.stores s on s.id = p.store_id
    where ci.id = any (v_cart)
    group by s.id order by s.id
  loop
    v_code := 'SLR-' || to_char(now() at time zone 'Asia/Makassar', 'YYMMDD') || '-'
              || upper(substr(md5(gen_random_uuid()::text), 1, 6));
    insert into public.orders (order_code, buyer_id, store_id, recipient_name, recipient_phone,
                               shipping_address, shipping_fee, total_amount, payment_method,
                               payment_channel, payment_info, notes)
    values (v_code, v_uid, v_store.id, btrim(p_recipient_name), btrim(p_recipient_phone),
            btrim(p_shipping_address), v_store.shipping_fee,
            v_store.items_total + v_store.shipping_fee, v_method, p_payment_channel,
            v_store.payment_info, nullif(btrim(p_notes), ''))
    returning id into v_order_id;

    insert into public.order_items (order_id, product_id, size_label, product_name, unit_price, quantity)
    select v_order_id, p.id, ci.size_label, p.name, p.price, ci.quantity
    from public.cart_items ci join public.products p on p.id = ci.product_id
    where ci.id = any (v_cart) and p.store_id = v_store.id;

    v_grand_total := v_grand_total + v_store.items_total + v_store.shipping_fee;
    order_id := v_order_id;
    order_code := v_code;
    store_id := v_store.id;
    total_amount := v_store.items_total + v_store.shipping_fee;
    return next;
  end loop;

  -- Price or shipping fee changed since the summary was shown: cancel everything.
  if p_expected_total is not null and p_expected_total <> v_grand_total then
    raise exception 'HARGA_BERUBAH';
  end if;

  -- products.stock of a sized product follows through the trigger.
  update public.product_sizes z set stock = z.stock - ci.quantity
  from public.cart_items ci
  where ci.id = any (v_cart) and ci.product_id = z.product_id and ci.size_label = z.label;
  update public.products p set stock = p.stock - ci.quantity
  from public.cart_items ci
  where ci.id = any (v_cart) and ci.product_id = p.id and ci.size_label = '';
  delete from public.cart_items ci where ci.id = any (v_cart);
end;
$$;

-- ============================================================ 4. COMPLETE AND CANCEL
-- A product can appear more than once in an order (S and M), so quantities are summed first.
create or replace function private.complete_order(p_order_id uuid) returns void
language plpgsql security definer set search_path = '' as $$
begin
  update public.orders set status = 'selesai' where id = p_order_id and status = 'dikirim';
  if not found then raise exception 'STATUS_TIDAK_SESUAI'; end if;
  update public.products p set sold_count = p.sold_count + t.quantity
  from (
    select oi.product_id, sum(oi.quantity)::integer as quantity
    from public.order_items oi where oi.order_id = p_order_id group by oi.product_id
  ) t
  where t.product_id = p.id;
end;
$$;

create or replace function private.cancel_order(p_order_id uuid, p_reason text) returns void
language plpgsql security definer set search_path = '' as $$
begin
  update public.orders set status = 'dibatalkan', status_reason = p_reason
  where id = p_order_id and status in ('menunggu_pembayaran', 'menunggu_konfirmasi', 'diproses');
  if not found then raise exception 'STATUS_TIDAK_SESUAI'; end if;
  perform 1 from public.products p
  where p.id in (select oi.product_id from public.order_items oi where oi.order_id = p_order_id)
  order by p.id for update;

  -- A size the seller has since removed comes back, because the goods really are back.
  insert into public.product_sizes as z (product_id, label, stock, sort_order)
  select oi.product_id, oi.size_label, sum(oi.quantity)::integer, 99
  from public.order_items oi
  where oi.order_id = p_order_id and oi.size_label <> ''
  group by oi.product_id, oi.size_label
  on conflict (product_id, label) do update set stock = z.stock + excluded.stock;
  update public.products p set stock = p.stock + oi.quantity
  from public.order_items oi
  where oi.order_id = p_order_id and oi.product_id = p.id and oi.size_label = '';
end;
$$;

-- ============================================================ 5. SAVE PRODUCT
-- Replaces create_product: product, pictures and sizes are saved together or not at all.
-- p_image_paths and p_sizes are complete lists; whatever is missing is deleted. The first path is the main picture.
-- p_sizes: [{"label": "S", "stock": 3}, ...]
drop function public.create_product(smallint, text, text, numeric, integer, text[]);
create function public.save_product(
  p_category_id smallint, p_name text, p_description text, p_price numeric, p_stock integer,
  p_image_paths text[], p_sizes jsonb default null, p_product_id uuid default null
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

-- ============================================================ 6. PRIVILEGES
revoke execute on function
  public.add_to_cart(uuid, text, integer),
  public.checkout(text, text, text, text, text, numeric),
  public.save_product(smallint, text, text, numeric, integer, text[], jsonb, uuid)
from public, anon, authenticated;
grant execute on function
  public.add_to_cart(uuid, text, integer),
  public.checkout(text, text, text, text, text, numeric),
  public.save_product(smallint, text, text, numeric, integer, text[], jsonb, uuid)
to authenticated;
