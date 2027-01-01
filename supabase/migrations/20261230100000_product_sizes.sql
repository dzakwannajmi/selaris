-- Stock per size (FR-18). Additive only; existing tables and data are not changed.
-- products.stock stays the sum of all sizes, so the catalog and filters need not know about sizes.

create table public.product_sizes (
  id uuid primary key default gen_random_uuid(),
  product_id uuid not null references public.products (id) on delete cascade,
  label varchar(20) not null check (btrim(label) <> ''),
  stock integer not null default 0 check (stock >= 0),
  sort_order smallint not null default 0,
  unique (product_id, label)
);

-- Keeps products.stock equal to the sum of its size stocks.
create function private.sync_sized_stock() returns trigger
language plpgsql security definer set search_path = '' as $$
declare
  v_product_id uuid := coalesce(new.product_id, old.product_id);
  v_total integer;
begin
  -- Lock first, then count, so two concurrent changes cannot use an old total.
  perform 1 from public.products where id = v_product_id for update;
  select sum(stock)::integer into v_total from public.product_sizes where product_id = v_product_id;
  -- The last size was removed: leave the product stock as it is.
  if v_total is not null then
    update public.products set stock = v_total where id = v_product_id and stock <> v_total;
  end if;
  return null;
end;
$$;
create trigger product_sizes_sync_stock after insert or delete or update of stock on public.product_sizes
  for each row execute function private.sync_sized_stock();

-- The stock of a sized product may only change through its sizes. This also holds back checkout of shirts
-- until the cart stores a size, so stock per size cannot drift.
create function private.guard_sized_stock() returns trigger
language plpgsql security definer set search_path = '' as $$
declare
  v_total integer;
begin
  select sum(stock)::integer into v_total from public.product_sizes where product_id = new.id;
  if v_total is not null and new.stock <> v_total then raise exception 'STOK_PER_UKURAN'; end if;
  return new;
end;
$$;
create trigger products_guard_sized_stock before update of stock on public.products
  for each row execute function private.guard_sized_stock();

revoke execute on function private.sync_sized_stock(), private.guard_sized_stock() from public;

-- Whoever may see a product may see its sizes. Sellers write through a database function.
revoke all on public.product_sizes from anon, authenticated;
grant all on public.product_sizes to service_role;
grant select on public.product_sizes to anon, authenticated;

alter table public.product_sizes enable row level security;
create policy product_sizes_select on public.product_sizes for select to anon, authenticated
  using (exists (select 1 from public.products p where p.id = product_id));
