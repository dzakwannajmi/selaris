-- Selecting items in the cart and changing their size (FR-07, FR-08, FR-18).
-- Unticked items stay in the cart at checkout. Ticked is the default, so the previous version
-- of the app keeps working as before.

-- ============================================================ 1. COLUMNS
alter table public.cart_items add column is_selected boolean not null default true;
grant update (size_label, is_selected) on public.cart_items to authenticated;

-- ============================================================ 2. CHANGE SIZE
-- SECURITY INVOKER: cart RLS still applies. If the new size is already in the cart, the two are merged.
create function public.change_cart_size(p_item_id uuid, p_size_label text) returns void
language plpgsql security invoker set search_path = '' as $$
declare
  v_item public.cart_items;
begin
  if not private.is_active_user() then raise exception 'TIDAK_DIIZINKAN'; end if;
  select * into v_item from public.cart_items ci where ci.id = p_item_id for update;
  if not found then raise exception 'TIDAK_DITEMUKAN'; end if;
  if v_item.size_label = p_size_label then return; end if;
  if not exists (
    select 1 from public.product_sizes z
    where z.product_id = v_item.product_id and z.label = p_size_label and z.stock > 0
  ) then raise exception 'UKURAN_WAJIB'; end if;

  update public.cart_items ci set quantity = ci.quantity + v_item.quantity, is_selected = ci.is_selected or v_item.is_selected
  where ci.user_id = v_item.user_id and ci.product_id = v_item.product_id and ci.size_label = p_size_label;
  if found then
    delete from public.cart_items ci where ci.id = p_item_id;
  else
    update public.cart_items ci set size_label = p_size_label where ci.id = p_item_id;
  end if;
end;
$$;
revoke execute on function public.change_cart_size(uuid, text) from public, anon, authenticated;
grant execute on function public.change_cart_size(uuid, text) to authenticated;

-- ============================================================ 3. ADD TO CART
-- Same as before; an item added again is ticked as well.
create or replace function public.add_to_cart(p_product_id uuid, p_size_label text default '', p_quantity integer default 1)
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
  on conflict (user_id, product_id, size_label) do update set quantity = ci.quantity + excluded.quantity, is_selected = true
  returning ci.quantity into v_total;
  if v_total > v_stock then raise exception 'STOK_TIDAK_CUKUP'; end if;
  return v_total;
end;
$$;

-- ============================================================ 4. CHECKOUT
-- Same as before; only ticked items are ordered and removed from the cart.
create or replace function public.checkout(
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
  from (select ci.id from public.cart_items ci where ci.user_id = v_uid and ci.is_selected order by ci.id for update) t;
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
