-- Saved addresses (FR-23). Adds one table only; checkout still copies the address into orders as text,
-- so old orders do not change when an address is edited or deleted.

create table public.addresses (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles (id) on delete cascade,
  recipient_name varchar(100) not null check (btrim(recipient_name) <> ''),
  phone varchar(20) not null check (btrim(phone) <> ''),
  street varchar(300) not null check (btrim(street) <> ''),
  district varchar(60) not null check (btrim(district) <> ''),
  city varchar(60) not null check (btrim(city) <> ''),
  province varchar(60) not null check (btrim(province) <> ''),
  postal_code varchar(5) not null check (postal_code ~ '^[0-9]{5}$'),
  -- The one chosen last is the one in use. No "primary" column that would have to stay unique.
  chosen_at timestamptz not null default now(),
  created_at timestamptz not null default now()
);
create index addresses_user_chosen_idx on public.addresses (user_id, chosen_at desc);

revoke all on public.addresses from anon, authenticated;
grant all on public.addresses to service_role;
grant select, delete,
  insert (user_id, recipient_name, phone, street, district, city, province, postal_code, chosen_at),
  update (recipient_name, phone, street, district, city, province, postal_code, chosen_at)
on public.addresses to authenticated;

-- Home addresses are for their owner only. Sellers see the copy on their order; admins do not need this table.
alter table public.addresses enable row level security;
create policy addresses_select on public.addresses for select to authenticated
  using (user_id = (select auth.uid()));
create policy addresses_insert on public.addresses for insert to authenticated
  with check (user_id = (select auth.uid()) and (select private.is_active_user()));
create policy addresses_update on public.addresses for update to authenticated
  using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));
create policy addresses_delete on public.addresses for delete to authenticated
  using (user_id = (select auth.uid()));
