-- Initial schema of the South Kalimantan art and craft marketplace.
-- Nine core tables. Columns added beyond the first design are marked [ADDED];
-- docs/ERD.md section 4 says why.

-- ============================================================ 1. TYPES
create type public.user_role as enum ('buyer', 'seller', 'admin');
create type public.store_status as enum ('menunggu_verifikasi', 'aktif', 'ditolak', 'ditangguhkan');
create type public.order_status as enum (
  'menunggu_pembayaran', 'menunggu_konfirmasi', 'diproses', 'dikirim', 'selesai', 'dibatalkan'
);

-- ============================================================ 2. TABLES
create table public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  full_name varchar(100) not null,
  phone varchar(20),
  role public.user_role not null default 'buyer',
  avatar_url text,
  is_active boolean not null default true, -- [ADDED] FR-15
  created_at timestamptz not null default now()
);

create table public.stores (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null unique references public.profiles (id),
  name varchar(100) not null unique,
  slug varchar(120) not null unique,
  description text,
  city varchar(60) not null check (city in (
    'Kabupaten Balangan', 'Kabupaten Banjar', 'Kabupaten Barito Kuala',
    'Kabupaten Hulu Sungai Selatan', 'Kabupaten Hulu Sungai Tengah',
    'Kabupaten Hulu Sungai Utara', 'Kabupaten Kotabaru', 'Kabupaten Tabalong',
    'Kabupaten Tanah Bumbu', 'Kabupaten Tanah Laut', 'Kabupaten Tapin',
    'Kota Banjarbaru', 'Kota Banjarmasin'
  )),
  address text,
  contact_phone varchar(20) not null,
  payment_info text,
  shipping_fee numeric(12, 2) not null default 0 check (shipping_fee >= 0),
  logo_url text,
  status public.store_status not null default 'menunggu_verifikasi',
  status_reason text,
  reviewed_by uuid references public.profiles (id),
  reviewed_at timestamptz,
  rating_avg numeric(3, 2) not null default 0 check (rating_avg between 0 and 5),
  rating_count integer not null default 0 check (rating_count >= 0),
  created_at timestamptz not null default now()
);

create table public.categories (
  id smallint generated always as identity primary key,
  name varchar(50) not null unique,
  slug varchar(60) not null unique,
  description text
);

create table public.products (
  id uuid primary key default gen_random_uuid(),
  store_id uuid not null references public.stores (id) on delete cascade,
  category_id smallint not null references public.categories (id) on delete restrict,
  name varchar(150) not null check (btrim(name) <> ''),
  description text,
  price numeric(12, 2) not null check (price > 0),
  stock integer not null default 0 check (stock >= 0),
  sold_count integer not null default 0 check (sold_count >= 0),
  is_active boolean not null default true,     -- switch owned by the seller
  is_blocked boolean not null default false,   -- [ADDED] switch owned by the admin, FR-13
  blocked_reason text,                         -- [ADDED]
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.product_images (
  id uuid primary key default gen_random_uuid(),
  product_id uuid not null references public.products (id) on delete cascade,
  image_path text not null,
  is_primary boolean not null default false,
  sort_order smallint not null default 0,
  created_at timestamptz not null default now()
);

create table public.cart_items (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles (id) on delete cascade,
  product_id uuid not null references public.products (id) on delete cascade,
  quantity integer not null check (quantity > 0),
  created_at timestamptz not null default now(),
  unique (user_id, product_id)
);

create table public.orders (
  id uuid primary key default gen_random_uuid(),
  order_code varchar(24) not null unique,
  buyer_id uuid not null references public.profiles (id) on delete restrict,
  store_id uuid not null references public.stores (id) on delete restrict,
  status public.order_status not null default 'menunggu_pembayaran',
  status_reason text, -- [ADDED] why a proof was rejected or an order cancelled
  recipient_name varchar(100) not null,
  recipient_phone varchar(20) not null,
  shipping_address text not null,
  shipping_fee numeric(12, 2) not null default 0,
  total_amount numeric(12, 2) not null check (total_amount >= 0),
  payment_method varchar(30) not null check (payment_method in ('transfer_bank', 'dompet_digital')),
  payment_info text, -- [ADDED] copy of the store account at checkout
  payment_proof_path text,
  paid_at timestamptz,
  tracking_number varchar(50),
  notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.order_items (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.orders (id) on delete cascade,
  product_id uuid not null references public.products (id) on delete restrict,
  product_name varchar(150) not null,
  unit_price numeric(12, 2) not null check (unit_price > 0),
  quantity integer not null check (quantity > 0),
  subtotal numeric(12, 2) generated always as (unit_price * quantity) stored
);

create table public.reviews (
  id uuid primary key default gen_random_uuid(),
  order_item_id uuid not null unique references public.order_items (id),
  product_id uuid not null references public.products (id),
  buyer_id uuid not null references public.profiles (id),
  rating smallint not null check (rating between 1 and 5),
  comment text,
  is_hidden boolean not null default false,
  created_at timestamptz not null default now()
);

-- ============================================================ 3. INDEXES
create unique index stores_name_lower_key on public.stores (lower(name));
create unique index product_images_one_primary on public.product_images (product_id) where is_primary;
create index products_category_idx on public.products (category_id);
create index products_store_idx on public.products (store_id);
create index products_price_idx on public.products (price);
create index stores_city_idx on public.stores (city);
create index stores_rating_idx on public.stores (rating_avg);
create index orders_buyer_idx on public.orders (buyer_id);
create index orders_store_status_idx on public.orders (store_id, status);
create index order_items_order_idx on public.order_items (order_id);
create index order_items_product_idx on public.order_items (product_id);
create index reviews_product_idx on public.reviews (product_id);
create index product_images_product_idx on public.product_images (product_id);

-- ============================================================ 4. HELPER FUNCTIONS (not exposed to the API)
create schema private;
grant usage on schema private to anon, authenticated;

create function private.is_active_user() returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.profiles where id = (select auth.uid()) and is_active);
$$;

create function private.is_admin() returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (
    select 1 from public.profiles where id = (select auth.uid()) and role = 'admin' and is_active
  );
$$;

create function private.owns_store(p_store_id uuid) returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.stores where id = p_store_id and owner_id = (select auth.uid()));
$$;

create function private.owns_active_store(p_store_id uuid) returns boolean
language sql stable security definer set search_path = '' as $$
  select private.is_active_user() and exists (
    select 1 from public.stores
    where id = p_store_id and owner_id = (select auth.uid()) and status = 'aktif'
  );
$$;

create function private.has_order_at(p_store_id uuid) returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.orders where store_id = p_store_id and buyer_id = (select auth.uid()));
$$;

create function private.can_view_order(p_order_id uuid) returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (
    select 1 from public.orders o
    where o.id = p_order_id
      and (o.buyer_id = (select auth.uid()) or private.owns_store(o.store_id) or private.is_admin())
  );
$$;

create function private.can_review(p_order_item_id uuid, p_product_id uuid) returns boolean
language sql stable security definer set search_path = '' as $$
  select private.is_active_user() and exists (
    select 1 from public.order_items oi join public.orders o on o.id = oi.order_id
    where oi.id = p_order_item_id and oi.product_id = p_product_id
      and o.buyer_id = (select auth.uid()) and o.status = 'selesai'
  );
$$;

-- ============================================================ 5. TRIGGERS
create function private.handle_new_user() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  -- The role is ALWAYS buyer; user metadata must never decide it.
  insert into public.profiles (id, full_name, phone)
  values (
    new.id,
    left(coalesce(nullif(btrim(new.raw_user_meta_data ->> 'full_name'), ''), 'Pengguna'), 100),
    left(nullif(btrim(new.raw_user_meta_data ->> 'phone'), ''), 20)
  );
  return new;
end;
$$;
create trigger on_auth_user_created after insert on auth.users
  for each row execute function private.handle_new_user();

create function private.touch_updated_at() returns trigger
language plpgsql set search_path = '' as $$
begin
  new.updated_at := now();
  return new;
end;
$$;
create trigger products_touch before update on public.products
  for each row execute function private.touch_updated_at();
create trigger orders_touch before update on public.orders
  for each row execute function private.touch_updated_at();

create function private.refresh_store_rating() returns trigger
language plpgsql security definer set search_path = '' as $$
declare
  v_store_id uuid;
begin
  select store_id into v_store_id from public.products where id = coalesce(new.product_id, old.product_id);
  perform 1 from public.stores where id = v_store_id for update;
  update public.stores s
  set rating_avg = r.avg_rating, rating_count = r.total
  from (
    select coalesce(round(avg(rv.rating), 2), 0) as avg_rating, count(*)::integer as total
    from public.reviews rv join public.products p on p.id = rv.product_id
    where p.store_id = v_store_id and not rv.is_hidden
  ) r
  where s.id = v_store_id;
  return null;
end;
$$;
create trigger reviews_refresh_rating after insert or update or delete on public.reviews
  for each row execute function private.refresh_store_rating();

-- ============================================================ 6. CATALOG VIEW
-- One source for the catalog page, search and filters (FR-03 to FR-05).
create view public.catalog_products with (security_invoker = true) as
select
  p.id, p.name, p.description, p.price, p.stock, p.sold_count, p.created_at,
  c.slug as category_slug, c.name as category_name,
  s.id as store_id, s.slug as store_slug, s.name as store_name,
  s.city, s.rating_avg, s.rating_count,
  (
    select pi.image_path from public.product_images pi
    where pi.product_id = p.id order by pi.is_primary desc, pi.sort_order limit 1
  ) as image_path,
  p.name || ' ' || coalesce(p.description, '') as search_text
from public.products p
join public.stores s on s.id = p.store_id
join public.categories c on c.id = p.category_id
where p.is_active and not p.is_blocked and s.status = 'aktif';

-- ============================================================ 7. BUSINESS FUNCTIONS (RPC)
-- Error codes are raised as the exception message; src/lib/errors.ts turns them into text.

create function public.submit_store(
  p_name text, p_city text, p_contact_phone text, p_payment_info text,
  p_description text default null, p_address text default null,
  p_shipping_fee numeric default 0, p_logo_url text default null
) returns uuid
language plpgsql security definer set search_path = '' as $$
declare
  v_uid uuid := (select auth.uid());
  v_store public.stores;
  v_slug text;
  v_id uuid;
begin
  if not private.is_active_user() then raise exception 'TIDAK_DIIZINKAN'; end if;
  if private.is_admin() then raise exception 'TIDAK_DIIZINKAN'; end if;
  if coalesce(btrim(p_name), '') = '' or coalesce(btrim(p_contact_phone), '') = ''
     or coalesce(btrim(p_payment_info), '') = '' then
    raise exception 'DATA_TIDAK_LENGKAP';
  end if;

  select * into v_store from public.stores where owner_id = v_uid for update;
  if found and v_store.status <> 'ditolak' then raise exception 'SUDAH_PUNYA_TOKO'; end if;
  if exists (select 1 from public.stores
             where lower(name) = lower(btrim(p_name)) and owner_id <> v_uid) then
    raise exception 'NAMA_TOKO_DIPAKAI';
  end if;

  v_slug := trim(both '-' from regexp_replace(lower(btrim(p_name)), '[^a-z0-9]+', '-', 'g'));
  if v_slug = '' or exists (select 1 from public.stores where slug = v_slug and owner_id <> v_uid) then
    v_slug := trim(both '-' from v_slug || '-' || substr(md5(gen_random_uuid()::text), 1, 6));
  end if;

  if v_store.id is null then
    insert into public.stores (owner_id, name, slug, city, contact_phone, payment_info,
                               description, address, shipping_fee, logo_url)
    values (v_uid, btrim(p_name), v_slug, p_city, btrim(p_contact_phone), btrim(p_payment_info),
            p_description, p_address, coalesce(p_shipping_fee, 0), p_logo_url)
    returning id into v_id;
  else
    update public.stores
    set name = btrim(p_name), slug = v_slug, city = p_city, contact_phone = btrim(p_contact_phone),
        payment_info = btrim(p_payment_info), description = p_description, address = p_address,
        shipping_fee = coalesce(p_shipping_fee, 0), logo_url = p_logo_url,
        status = 'menunggu_verifikasi', status_reason = null, reviewed_by = null, reviewed_at = null
    where id = v_store.id
    returning id into v_id;
  end if;
  return v_id;
end;
$$;

create function public.moderate_store(
  p_store_id uuid, p_decision public.store_status, p_reason text default null
) returns void
language plpgsql security definer set search_path = '' as $$
declare
  v_store public.stores;
begin
  if not private.is_admin() then raise exception 'TIDAK_DIIZINKAN'; end if;
  select * into v_store from public.stores where id = p_store_id for update;
  if not found then raise exception 'TIDAK_DITEMUKAN'; end if;

  if not (
    (p_decision = 'aktif' and v_store.status in ('menunggu_verifikasi', 'ditangguhkan'))
    or (p_decision = 'ditolak' and v_store.status = 'menunggu_verifikasi')
    or (p_decision = 'ditangguhkan' and v_store.status = 'aktif')
  ) then raise exception 'STATUS_TIDAK_SESUAI'; end if;
  if p_decision in ('ditolak', 'ditangguhkan') and coalesce(btrim(p_reason), '') = '' then
    raise exception 'ALASAN_WAJIB';
  end if;

  update public.stores
  set status = p_decision,
      status_reason = case when p_decision = 'aktif' then null else btrim(p_reason) end,
      reviewed_by = (select auth.uid()), reviewed_at = now()
  where id = p_store_id;
  if p_decision = 'aktif' then
    update public.profiles set role = 'seller' where id = v_store.owner_id and role = 'buyer';
  end if;
end;
$$;

-- Private store columns are for the owner and admins only.
create function public.get_store_private(p_store_id uuid)
returns table (payment_info text, status_reason text, reviewed_by uuid, reviewed_at timestamptz)
language sql stable security definer set search_path = '' as $$
  select s.payment_info, s.status_reason, s.reviewed_by, s.reviewed_at
  from public.stores s
  where s.id = p_store_id and (s.owner_id = (select auth.uid()) or private.is_admin());
$$;

-- SECURITY INVOKER: RLS still applies. A product and its pictures are saved together or not at all.
create function public.create_product(
  p_category_id smallint, p_name text, p_description text,
  p_price numeric, p_stock integer, p_image_paths text[]
) returns uuid
language plpgsql security invoker set search_path = '' as $$
declare
  v_store_id uuid;
  v_id uuid;
begin
  if coalesce(cardinality(p_image_paths), 0) = 0 then raise exception 'FOTO_WAJIB'; end if;
  select id into v_store_id from public.stores
  where owner_id = (select auth.uid()) and status = 'aktif';
  if v_store_id is null then raise exception 'TOKO_BELUM_AKTIF'; end if;

  insert into public.products (store_id, category_id, name, description, price, stock)
  values (v_store_id, p_category_id, btrim(p_name), p_description, p_price, p_stock)
  returning id into v_id;
  insert into public.product_images (product_id, image_path, is_primary, sort_order)
  select v_id, t.path, t.ord = 1, (t.ord - 1)::smallint
  from unnest(p_image_paths) with ordinality as t (path, ord);
  return v_id;
end;
$$;

create function public.moderate_product(p_product_id uuid, p_blocked boolean, p_reason text default null)
returns void
language plpgsql security definer set search_path = '' as $$
begin
  if not private.is_admin() then raise exception 'TIDAK_DIIZINKAN'; end if;
  if p_blocked and coalesce(btrim(p_reason), '') = '' then raise exception 'ALASAN_WAJIB'; end if;
  update public.products
  set is_blocked = p_blocked, blocked_reason = case when p_blocked then btrim(p_reason) end
  where id = p_product_id;
  if not found then raise exception 'TIDAK_DITEMUKAN'; end if;
end;
$$;

create function public.set_user_active(p_user_id uuid, p_active boolean) returns void
language plpgsql security definer set search_path = '' as $$
begin
  if not private.is_admin() then raise exception 'TIDAK_DIIZINKAN'; end if;
  update public.profiles set is_active = p_active where id = p_user_id and role <> 'admin';
  if not found then raise exception 'TIDAK_DITEMUKAN'; end if;
  if not p_active then
    update public.stores
    set status = 'ditangguhkan', status_reason = 'Akun pemilik dinonaktifkan.',
        reviewed_by = (select auth.uid()), reviewed_at = now()
    where owner_id = p_user_id and status = 'aktif';
  end if;
end;
$$;

-- One transaction: an order per store, copies of the items, stock taken, cart emptied.
create function public.checkout(
  p_recipient_name text, p_recipient_phone text, p_shipping_address text,
  p_payment_method text, p_notes text default null, p_expected_total numeric default null
) returns table (order_id uuid, order_code text, store_id uuid, total_amount numeric)
language plpgsql security definer set search_path = '' as $$
declare
  v_uid uuid := (select auth.uid());
  v_cart uuid[];
  v_problems jsonb;
  v_store record;
  v_order_id uuid;
  v_code text;
  v_grand_total numeric := 0;
begin
  if not private.is_active_user() then raise exception 'TIDAK_DIIZINKAN'; end if;
  if coalesce(btrim(p_recipient_name), '') = '' or coalesce(btrim(p_recipient_phone), '') = ''
     or coalesce(btrim(p_shipping_address), '') = ''
     or coalesce(p_payment_method, '') not in ('transfer_bank', 'dompet_digital') then
    raise exception 'DATA_TIDAK_LENGKAP';
  end if;

  select array_agg(t.id) into v_cart
  from (select ci.id from public.cart_items ci where ci.user_id = v_uid order by ci.id for update) t;
  if v_cart is null then raise exception 'KERANJANG_KOSONG'; end if;

  -- Lock products in a fixed order so two concurrent checkouts cannot deadlock.
  perform 1 from public.products p
  where p.id in (select ci.product_id from public.cart_items ci where ci.id = any (v_cart))
  order by p.id for update;

  select jsonb_agg(jsonb_build_object(
    'product_id', p.id, 'name', p.name, 'requested', ci.quantity,
    'available', case when p.is_active and not p.is_blocked and s.status = 'aktif'
                           and s.owner_id <> v_uid then p.stock else 0 end))
  into v_problems
  from public.cart_items ci
  join public.products p on p.id = ci.product_id
  join public.stores s on s.id = p.store_id
  where ci.id = any (v_cart)
    and (not p.is_active or p.is_blocked or s.status <> 'aktif' or s.owner_id = v_uid
         or p.stock < ci.quantity);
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
                               payment_info, notes)
    values (v_code, v_uid, v_store.id, btrim(p_recipient_name), btrim(p_recipient_phone),
            btrim(p_shipping_address), v_store.shipping_fee,
            v_store.items_total + v_store.shipping_fee, p_payment_method,
            v_store.payment_info, nullif(btrim(p_notes), ''))
    returning id into v_order_id;

    insert into public.order_items (order_id, product_id, product_name, unit_price, quantity)
    select v_order_id, p.id, p.name, p.price, ci.quantity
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

  update public.products p set stock = p.stock - ci.quantity
  from public.cart_items ci where ci.id = any (v_cart) and ci.product_id = p.id;
  delete from public.cart_items ci where ci.id = any (v_cart);
end;
$$;

create function public.submit_payment_proof(p_order_id uuid, p_path text) returns void
language plpgsql security definer set search_path = '' as $$
begin
  if not private.is_active_user() then raise exception 'TIDAK_DIIZINKAN'; end if;
  if p_path is null or p_path not like p_order_id::text || '/%' then
    raise exception 'DATA_TIDAK_LENGKAP';
  end if;
  update public.orders
  set status = 'menunggu_konfirmasi', payment_proof_path = p_path, paid_at = now(), status_reason = null
  where id = p_order_id and buyer_id = (select auth.uid()) and status = 'menunggu_pembayaran';
  if not found then raise exception 'STATUS_TIDAK_SESUAI'; end if;
end;
$$;

-- Shared by seller and buyer when an order is completed.
create function private.complete_order(p_order_id uuid) returns void
language plpgsql security definer set search_path = '' as $$
begin
  update public.orders set status = 'selesai' where id = p_order_id and status = 'dikirim';
  if not found then raise exception 'STATUS_TIDAK_SESUAI'; end if;
  update public.products p set sold_count = p.sold_count + oi.quantity
  from public.order_items oi where oi.order_id = p_order_id and oi.product_id = p.id;
end;
$$;

-- Shared by seller and buyer when an order is cancelled. Stock goes back.
create function private.cancel_order(p_order_id uuid, p_reason text) returns void
language plpgsql security definer set search_path = '' as $$
begin
  update public.orders set status = 'dibatalkan', status_reason = p_reason
  where id = p_order_id and status in ('menunggu_pembayaran', 'menunggu_konfirmasi', 'diproses');
  if not found then raise exception 'STATUS_TIDAK_SESUAI'; end if;
  perform 1 from public.products p
  where p.id in (select oi.product_id from public.order_items oi where oi.order_id = p_order_id)
  order by p.id for update;
  update public.products p set stock = p.stock + oi.quantity
  from public.order_items oi where oi.order_id = p_order_id and oi.product_id = p.id;
end;
$$;

-- A buyer may cancel only before uploading a payment proof.
create function public.buyer_cancel_order(p_order_id uuid) returns void
language plpgsql security definer set search_path = '' as $$
declare
  v_order public.orders;
begin
  select * into v_order from public.orders where id = p_order_id for update;
  if not found or v_order.buyer_id <> (select auth.uid()) or not private.is_active_user() then
    raise exception 'TIDAK_DIIZINKAN';
  end if;
  if v_order.status <> 'menunggu_pembayaran' then raise exception 'STATUS_TIDAK_SESUAI'; end if;
  perform private.cancel_order(p_order_id, 'Dibatalkan pembeli.');
end;
$$;

create function public.confirm_received(p_order_id uuid) returns void
language plpgsql security definer set search_path = '' as $$
begin
  if not private.is_active_user() or not exists (
    select 1 from public.orders where id = p_order_id and buyer_id = (select auth.uid())
  ) then raise exception 'TIDAK_DIIZINKAN'; end if;
  perform private.complete_order(p_order_id);
end;
$$;

-- p_action: konfirmasi (accept) | tolak_bukti (reject proof) | kirim (ship) | selesaikan (complete) | batalkan (cancel)
create function public.seller_update_order(
  p_order_id uuid, p_action text, p_reason text default null, p_tracking_number text default null
) returns void
language plpgsql security definer set search_path = '' as $$
declare
  v_order public.orders;
begin
  select * into v_order from public.orders where id = p_order_id for update;
  -- Store status is deliberately not checked: a suspended store still finishes its running orders.
  if not found or not private.owns_store(v_order.store_id) then
    raise exception 'TIDAK_DIIZINKAN';
  end if;

  if p_action = 'konfirmasi' and v_order.status = 'menunggu_konfirmasi' then
    update public.orders set status = 'diproses' where id = p_order_id;
  elsif p_action = 'tolak_bukti' and v_order.status = 'menunggu_konfirmasi' then
    if coalesce(btrim(p_reason), '') = '' then raise exception 'ALASAN_WAJIB'; end if;
    update public.orders
    set status = 'menunggu_pembayaran', payment_proof_path = null, paid_at = null,
        status_reason = btrim(p_reason)
    where id = p_order_id;
  elsif p_action = 'kirim' and v_order.status = 'diproses' then
    if coalesce(btrim(p_tracking_number), '') = '' then raise exception 'RESI_WAJIB'; end if;
    update public.orders set status = 'dikirim', tracking_number = btrim(p_tracking_number)
    where id = p_order_id;
  elsif p_action = 'selesaikan' and v_order.status = 'dikirim' then
    perform private.complete_order(p_order_id);
  elsif p_action = 'batalkan'
        and v_order.status in ('menunggu_pembayaran', 'menunggu_konfirmasi', 'diproses') then
    if coalesce(btrim(p_reason), '') = '' then raise exception 'ALASAN_WAJIB'; end if;
    perform private.cancel_order(p_order_id, btrim(p_reason));
  else
    raise exception 'STATUS_TIDAK_SESUAI';
  end if;
end;
$$;

-- FR-16. SECURITY INVOKER: a seller only counts orders of their own store.
create function public.store_sales_summary(p_store_id uuid, p_from timestamptz, p_to timestamptz)
returns table (status public.order_status, order_count bigint, total_sales numeric)
language sql stable security invoker set search_path = '' as $$
  select o.status, count(*), sum(o.total_amount - o.shipping_fee)
  from public.orders o
  where o.store_id = p_store_id and private.owns_store(p_store_id)
    and o.created_at >= p_from and o.created_at < p_to
  group by o.status;
$$;

-- ============================================================ 8. PRIVILEGES
revoke all on all tables in schema public from anon, authenticated;
grant all on all tables in schema public to service_role;

grant select on public.categories, public.products, public.product_images,
  public.reviews, public.catalog_products to anon, authenticated;
-- payment_info, status_reason, reviewed_by and reviewed_at are deliberately not granted.
grant select (id, owner_id, name, slug, description, city, address, contact_phone, shipping_fee,
              logo_url, status, rating_avg, rating_count, created_at)
  on public.stores to anon, authenticated;
grant select on public.profiles, public.cart_items, public.orders, public.order_items to authenticated;

grant update (full_name, phone, avatar_url) on public.profiles to authenticated;
grant update (description, city, address, contact_phone, payment_info, shipping_fee, logo_url)
  on public.stores to authenticated;
grant insert (name, slug, description), update (name, slug, description) on public.categories to authenticated;
grant insert (store_id, category_id, name, description, price, stock, is_active),
      update (category_id, name, description, price, stock, is_active), delete
  on public.products to authenticated;
grant insert (product_id, image_path, is_primary, sort_order), update (is_primary, sort_order), delete
  on public.product_images to authenticated;
grant insert (user_id, product_id, quantity), update (quantity), delete on public.cart_items to authenticated;
grant insert (order_item_id, product_id, buyer_id, rating, comment), update (is_hidden)
  on public.reviews to authenticated;

revoke execute on all functions in schema public from public, anon, authenticated;
grant execute on function
  public.submit_store(text, text, text, text, text, text, numeric, text),
  public.moderate_store(uuid, public.store_status, text),
  public.get_store_private(uuid),
  public.create_product(smallint, text, text, numeric, integer, text[]),
  public.moderate_product(uuid, boolean, text),
  public.set_user_active(uuid, boolean),
  public.checkout(text, text, text, text, text, numeric),
  public.submit_payment_proof(uuid, text),
  public.confirm_received(uuid),
  public.buyer_cancel_order(uuid),
  public.seller_update_order(uuid, text, text, text),
  public.store_sales_summary(uuid, timestamptz, timestamptz)
to authenticated;

revoke execute on all functions in schema private from public;
grant execute on function
  private.is_active_user(), private.is_admin(), private.owns_store(uuid),
  private.owns_active_store(uuid), private.has_order_at(uuid),
  private.can_view_order(uuid), private.can_review(uuid, uuid)
to anon, authenticated;

-- ============================================================ 9. ROW LEVEL SECURITY
alter table public.profiles enable row level security;
alter table public.stores enable row level security;
alter table public.categories enable row level security;
alter table public.products enable row level security;
alter table public.product_images enable row level security;
alter table public.cart_items enable row level security;
alter table public.orders enable row level security;
alter table public.order_items enable row level security;
alter table public.reviews enable row level security;

create policy profiles_select on public.profiles for select to authenticated
  using (id = (select auth.uid()) or (select private.is_admin()));
create policy profiles_update_own on public.profiles for update to authenticated
  using (id = (select auth.uid()) and is_active) with check (id = (select auth.uid()));

create policy stores_select on public.stores for select to anon, authenticated
  using (status = 'aktif' or owner_id = (select auth.uid()) or (select private.is_admin())
         or private.has_order_at(id));
create policy stores_update_own on public.stores for update to authenticated
  using (owner_id = (select auth.uid()) and (select private.is_active_user()))
  with check (owner_id = (select auth.uid()));

create policy categories_select on public.categories for select to anon, authenticated using (true);
create policy categories_insert on public.categories for insert to authenticated
  with check ((select private.is_admin()));
create policy categories_update on public.categories for update to authenticated
  using ((select private.is_admin())) with check ((select private.is_admin()));

create policy products_select on public.products for select to anon, authenticated
  using (
    (is_active and not is_blocked
      and exists (select 1 from public.stores s where s.id = store_id and s.status = 'aktif'))
    or private.owns_store(store_id) or (select private.is_admin())
  );
create policy products_insert on public.products for insert to authenticated
  with check (private.owns_active_store(store_id));
create policy products_update on public.products for update to authenticated
  using (private.owns_active_store(store_id)) with check (private.owns_active_store(store_id));
create policy products_delete on public.products for delete to authenticated
  using (private.owns_active_store(store_id));

create policy product_images_select on public.product_images for select to anon, authenticated
  using (exists (select 1 from public.products p where p.id = product_id));
create policy product_images_insert on public.product_images for insert to authenticated
  with check (exists (select 1 from public.products p
                      where p.id = product_id and private.owns_active_store(p.store_id)));
create policy product_images_update on public.product_images for update to authenticated
  using (exists (select 1 from public.products p
                 where p.id = product_id and private.owns_active_store(p.store_id)));
create policy product_images_delete on public.product_images for delete to authenticated
  using (exists (select 1 from public.products p
                 where p.id = product_id and private.owns_active_store(p.store_id)));

create policy cart_items_select on public.cart_items for select to authenticated
  using (user_id = (select auth.uid()));
create policy cart_items_insert on public.cart_items for insert to authenticated
  with check (user_id = (select auth.uid()) and (select private.is_active_user()));
create policy cart_items_update on public.cart_items for update to authenticated
  using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));
create policy cart_items_delete on public.cart_items for delete to authenticated
  using (user_id = (select auth.uid()));

-- No write policy on orders or order_items: every change goes through the functions in section 7.
create policy orders_select on public.orders for select to authenticated
  using (buyer_id = (select auth.uid()) or private.owns_store(store_id) or (select private.is_admin()));
create policy order_items_select on public.order_items for select to authenticated
  using (private.can_view_order(order_id));

create policy reviews_select on public.reviews for select to anon, authenticated
  using (not is_hidden or buyer_id = (select auth.uid()) or (select private.is_admin()));
create policy reviews_insert on public.reviews for insert to authenticated
  with check (buyer_id = (select auth.uid()) and private.can_review(order_item_id, product_id));
create policy reviews_moderate on public.reviews for update to authenticated
  using ((select private.is_admin())) with check ((select private.is_admin()));

-- ============================================================ 10. STORAGE
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types) values
  ('product-images', 'product-images', true, 2097152, array['image/jpeg', 'image/png', 'image/webp']),
  ('payment-proofs', 'payment-proofs', false, 2097152, array['image/jpeg', 'image/png', 'image/webp']);

-- Path pattern: product-images/{user_id}/{uuid}.webp  |  payment-proofs/{order_id}/{uuid}.webp
create policy product_images_upload on storage.objects for insert to authenticated
  with check (bucket_id = 'product-images' and (storage.foldername(name))[1] = (select auth.uid())::text
              and (select private.is_active_user()));
create policy product_images_owner_select on storage.objects for select to authenticated
  using (bucket_id = 'product-images' and (storage.foldername(name))[1] = (select auth.uid())::text);
create policy product_images_remove on storage.objects for delete to authenticated
  using (bucket_id = 'product-images' and (storage.foldername(name))[1] = (select auth.uid())::text);
create policy payment_proofs_upload on storage.objects for insert to authenticated
  with check (bucket_id = 'payment-proofs' and exists (
    select 1 from public.orders o
    where o.id::text = (storage.foldername(name))[1]
      and o.buyer_id = (select auth.uid()) and o.status = 'menunggu_pembayaran'));
create policy payment_proofs_read on storage.objects for select to authenticated
  using (bucket_id = 'payment-proofs' and exists (
    select 1 from public.orders o where o.id::text = (storage.foldername(name))[1]));

-- ============================================================ 11. INITIAL DATA
insert into public.categories (name, slug, description) values
  ('Sasirangan', 'sasirangan', 'Kain khas Banjar dengan motif dari teknik jelujur dan ikat-celup.'),
  ('Anyaman Purun', 'anyaman-purun', 'Tas, topi, bakul, dan tikar dari anyaman tumbuhan rawa purun.'),
  ('Rotan', 'rotan', 'Lampit, perabot, dan anyaman fungsional dari rotan.');
