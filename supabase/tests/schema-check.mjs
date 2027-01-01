import { PGlite } from '@electric-sql/pglite';
import { readFileSync, readdirSync } from 'fs';
// Checks the schema, the business flows and RLS in an in-memory Postgres (PGlite). No Docker, no Supabase connection.
// Run from the project root: node supabase/tests/schema-check.mjs
const R = new URL('../..', import.meta.url).pathname;
const db = new PGlite();
await db.exec(`create role anon; create role authenticated; create role service_role bypassrls;
create schema auth; create table auth.users(id uuid primary key default gen_random_uuid(), raw_user_meta_data jsonb);
create function auth.uid() returns uuid language sql stable as $$select nullif(current_setting('request.uid',true),'')::uuid$$;
grant usage on schema auth to anon,authenticated;
create schema storage; grant usage on schema storage to anon,authenticated;
create table storage.buckets(id text primary key,name text,public boolean,file_size_limit bigint,allowed_mime_types text[]);
create table storage.objects(id uuid default gen_random_uuid(),bucket_id text,name text); alter table storage.objects enable row level security;
grant select,insert,delete on storage.objects to authenticated,anon;
create function storage.foldername(n text) returns text[] language sql immutable as $$select (string_to_array(n,'/'))[1:array_length(string_to_array(n,'/'),1)-1]$$;
-- mimic the older Supabase default: everything is granted first
alter default privileges in schema public grant all on tables to anon,authenticated;
alter default privileges in schema public grant execute on functions to anon,authenticated;`);
for (const name of readdirSync(R + '/supabase/migrations').sort())
  await db.exec(readFileSync(R + '/supabase/migrations/' + name, 'utf8'));
console.log((await db.query('select version()')).rows[0].version.slice(0, 16));
let ok = 0,
  bad = 0;
const t = (n, c, x = '') => {
  if (c) ok++;
  else bad++;
  console.log(c ? 'ok  ' : 'FAIL', n, c ? '' : x);
};
const as = async (uid, sql, p = []) => {
  await db.query(`select set_config('request.uid',$1,false)`, [uid || '']);
  await db.exec(`set role ${uid ? 'authenticated' : 'anon'}`);
  try {
    return (await db.query(sql, p)).rows;
  } finally {
    await db.exec('reset role');
  }
};
const err = async (n, uid, sql, p, m) => {
  try {
    await as(uid, sql, p);
    t(n, false, 'tidak ditolak');
  } catch (e) {
    t(n, e.message.includes(m), e.message);
  }
};
const q = async (s, p) => (await db.query(s, p)).rows;
const U = {};
for (const n of ['admin', 's1', 's2', 'b1', 'b2'])
  U[n] = (
    await q(`insert into auth.users(raw_user_meta_data) values($1) returning id`, [
      { full_name: n, role: 'admin' },
    ])
  )[0].id;
t(
  'metadata tidak bisa memberi peran admin',
  (await q(`select count(*)::int c from profiles where role<>'buyer'`))[0].c === 0,
);
await q(`update profiles set role='admin' where id=$1`, [U.admin]);
const sub = (u, n) =>
  as(u, `select submit_store($1,'Kota Banjarmasin','08','Bank X 1','d','a',10000) id`, [n]).then(
    (r) => r[0].id,
  );
const A = await sub(U.s1, 'Toko Satu'),
  B = await sub(U.s2, 'Toko Dua');
await err(
  'nama toko kembar beda huruf ditolak',
  U.b1,
  `select submit_store('TOKO satu','Kota Banjarmasin','08','x')`,
  [],
  'NAMA_TOKO_DIPAKAI',
);
await err(
  'toko kedua ditolak',
  U.s1,
  `select submit_store('Lain','Kota Banjarmasin','08','x')`,
  [],
  'SUDAH_PUNYA_TOKO',
);
t('toko menunggu tak terlihat anon', (await as(null, 'select id from stores')).length === 0);
const mk = (u, n, p, s) =>
  as(u, `select save_product(1::smallint,$1,'desk',$2,$3,array[$4,$5]) id`, [n, p, s, u + '/a.webp', u + '/b.webp']).then(
    (r) => r[0].id,
  );
await err(
  'produk sebelum aktif ditolak',
  U.s1,
  `select save_product(1::smallint,'a','d',1,1,array['x'])`,
  [],
  'TOKO_BELUM_AKTIF',
);
await err('bukan admin tak bisa moderasi', U.s1, `select moderate_store($1,'aktif')`, [A], 'TIDAK_DIIZINKAN');
await err('tolak tanpa alasan', U.admin, `select moderate_store($1,'ditolak',' ')`, [A], 'ALASAN_WAJIB');
await as(U.admin, `select moderate_store($1,'ditolak','foto kurang')`, [A]);
t(
  'pemilik melihat alasan',
  (await as(U.s1, 'select status_reason r from get_store_private($1)', [A]))[0].r === 'foto kurang',
);
t(
  'orang lain tidak melihat kolom privat',
  (await as(U.b1, 'select * from get_store_private($1)', [A])).length === 0,
);
await sub(U.s1, 'Toko Satu');
for (const x of [A, B]) await as(U.admin, `select moderate_store($1,'aktif')`, [x]);
t('peran jadi seller', (await q('select role from profiles where id=$1', [U.s1]))[0].role === 'seller');
const P = await mk(U.s1, 'Kain Gigi Haruan', 100000, 5),
  Q = await mk(U.s2, 'Tas Purun', 50000, 2);
await err(
  'harga 0 ditolak',
  U.s1,
  `select save_product(1::smallint,'a','d',0,1,array[$1])`,
  [U.s1 + '/a.webp'],
  'check constraint',
);
await err(
  'stok negatif ditolak',
  U.s1,
  `select save_product(1::smallint,'a','d',1,-1,array[$1])`,
  [U.s1 + '/a.webp'],
  'check constraint',
);
await err(
  'tanpa foto ditolak',
  U.s1,
  `select save_product(1::smallint,'a','d',1,1,array[]::text[])`,
  [],
  'FOTO_WAJIB',
);
t(
  'katalog anon 2 produk + foto',
  (
    await as(
      null,
      `select image_path from catalog_products where search_text ilike '%gigi%' and city='Kota Banjarmasin'`,
    )
  )[0]?.image_path === U.s1 + '/a.webp',
);
await err(
  'payment_info tak terbaca publik',
  null,
  'select payment_info from stores',
  [],
  'permission denied',
);
await as(U.s2, `update products set price=1 where id=$1`, [P]);
t(
  'penjual lain tak bisa ubah produk',
  +(await q('select price from products where id=$1', [P]))[0].price === 100000,
);
await err(
  'penjual tak bisa ubah sold_count',
  U.s1,
  'update products set sold_count=9 where id=$1',
  [P],
  'permission denied',
);
await err(
  'penjual tak bisa buka blokir',
  U.s1,
  'update products set is_blocked=false where id=$1',
  [P],
  'permission denied',
);
await err(
  'user tak bisa ubah peran',
  U.b1,
  `update profiles set role='admin' where id=$1`,
  [U.b1],
  'permission denied',
);
await err(
  'pemilik tak bisa aktifkan toko',
  U.s1,
  `update stores set status='aktif' where id=$1`,
  [A],
  'permission denied',
);
await as(U.s1, `update stores set payment_info='Bank Baru',shipping_fee=12000 where id=$1`, [A]);
t(
  'pemilik bisa ubah rekening',
  (await q('select payment_info p from stores where id=$1', [A]))[0].p === 'Bank Baru',
);
const cart = (u, p, n) =>
  as(u, 'insert into cart_items(user_id,product_id,quantity) values($1,$2,$3)', [u, p, n]);
const CO = `select * from checkout('Nama','08','Alamat','bca',null,$1)`;
await err('checkout keranjang kosong', U.b1, CO, [null], 'KERANJANG_KOSONG');
await cart(U.b1, P, 2);
await cart(U.b1, Q, 3);
t('keranjang orang lain tak terlihat', (await as(U.b2, 'select * from cart_items')).length === 0);
await err('stok kurang ditolak', U.b1, CO, [null], 'STOK_TIDAK_CUKUP');
await as(U.b1, 'update cart_items set quantity=1 where product_id=$1', [Q]);
await err('harga berubah ditolak', U.b1, CO, [1], 'HARGA_BERUBAH');
t(
  'gagal = tanpa pesanan & stok utuh',
  (await q('select count(*)::int c from orders'))[0].c === 0 &&
    (await q('select stock from products where id=$1', [P]))[0].stock === 5 &&
    (await q('select * from cart_items')).length === 2,
);
const O = await as(U.b1, CO, [212000 + 60000]);
t('satu pesanan per toko', O.length === 2);
t('kode pesanan', /^SLR-\d{6}-[0-9A-F]{6}$/.test(O[0].order_code), O[0].order_code);
t(
  'stok turun & keranjang kosong',
  (await q('select stock from products where id=$1', [P]))[0].stock === 3 &&
    (await q('select * from cart_items')).length === 0,
);
const o1 = O.find((o) => o.store_id === A).order_id,
  o2 = O.find((o) => o.store_id === B).order_id;
t(
  'rekening tersalin ke pesanan',
  (await as(U.b1, 'select payment_info p from orders where id=$1', [o1]))[0].p === 'Bank Baru',
);
t(
  'pembeli lain tak lihat pesanan',
  (await as(U.b2, 'select * from orders')).length === 0 &&
    (await as(U.b2, 'select * from order_items')).length === 0,
);
t('penjual hanya lihat pesanannya', (await as(U.s2, 'select * from orders')).length === 1);
await err(
  'pesanan tak bisa diubah langsung',
  U.b1,
  `update orders set status='selesai'`,
  [],
  'permission denied',
);
await err(
  'penjual lain tak bisa proses',
  U.s2,
  `select seller_update_order($1,'batalkan','x')`,
  [o1],
  'TIDAK_DIIZINKAN',
);
const up = (u, b, n) => as(u, 'insert into storage.objects(bucket_id,name) values($1,$2)', [b, n]);
await err(
  'unggah bukti pesanan orang lain',
  U.b2,
  'insert into storage.objects(bucket_id,name) values($1,$2)',
  ['payment-proofs', o1 + '/a.webp'],
  'row-level security',
);
await up(U.b1, 'payment-proofs', o1 + '/a.webp');
t(
  'bukti: penjual lihat, orang lain tidak',
  (await as(U.s1, 'select * from storage.objects')).length === 1 &&
    (await as(U.s2, 'select * from storage.objects')).length === 0,
);
await err(
  'foto ke folder orang lain',
  U.s2,
  'insert into storage.objects(bucket_id,name) values($1,$2)',
  ['product-images', U.s1 + '/a.webp'],
  'row-level security',
);
const proof = () => as(U.b1, 'select submit_payment_proof($1,$2)', [o1, o1 + '/a.webp']);
const sel = (a, r = null, k = null) => as(U.s1, 'select seller_update_order($1,$2,$3,$4)', [o1, a, r, k]);
await proof();
await sel('tolak_bukti', 'buram');
t(
  'bukti ditolak kembali menunggu bayar',
  (await q('select status,status_reason r from orders where id=$1', [o1]))[0].status ===
    'menunggu_pembayaran',
);
await proof();
await sel('konfirmasi');
await err('kirim tanpa resi', U.s1, `select seller_update_order($1,'kirim')`, [o1], 'RESI_WAJIB');
const it = (await q('select id from order_items where order_id=$1', [o1]))[0].id;
const rev = `insert into reviews(order_item_id,product_id,buyer_id,rating,comment) values($1,$2,$3,$4,'k')`;
await err('ulasan sebelum selesai', U.b1, rev, [it, P, U.b1, 5], 'row-level security');
await as(U.admin, `select moderate_store($1,'ditangguhkan','cek')`, [A]);
t('toko tangguh hilang dari katalog', (await as(null, 'select * from catalog_products')).length === 1);
t(
  'pembeli tetap lihat toko di pesanannya',
  (await as(U.b1, 'select name from stores where id=$1', [A])).length === 1,
);
await sel('kirim', null, 'RESI1');
t(
  'toko tangguh tetap bisa kirim',
  (await q('select status from orders where id=$1', [o1]))[0].status === 'dikirim',
);
await as(U.b1, 'select confirm_received($1)', [o1]);
t('sold_count naik', (await q('select sold_count s from products where id=$1', [P]))[0].s === 2);
await as(U.b1, rev, [it, P, U.b1, 4]);
await err('ulasan kedua', U.b1, rev, [it, P, U.b1, 4], 'duplicate');
t('rating toko dihitung', +(await q('select rating_avg r from stores where id=$1', [A]))[0].r === 4);
await as(U.admin, 'update reviews set is_hidden=true');
t(
  'ulasan disembunyikan, rating dihitung ulang',
  +(await q('select rating_avg r from stores where id=$1', [A]))[0].r === 0,
);
await as(U.s2, `select seller_update_order($1,'batalkan','habis')`, [o2]);
t('batal mengembalikan stok', (await q('select stock from products where id=$1', [Q]))[0].stock === 2);
await as(U.admin, `select moderate_store($1,'aktif')`, [A]);
await err('hapus produk pernah dipesan', U.s1, 'delete from products where id=$1', [P], 'foreign key');
await as(U.admin, `select moderate_product($1,true,'melanggar')`, [P]);
t('produk diblokir hilang', (await as(null, 'select * from catalog_products')).length === 1);
t(
  'ringkasan penjualan',
  (
    await as(U.s1, `select * from store_sales_summary($1,now()-interval '1 day',now()+interval '1 day')`, [A])
  ).some((r) => r.status === 'selesai' && +r.total_sales === 200000),
);
t(
  'ringkasan toko lain kosong',
  (await as(U.s2, `select * from store_sales_summary($1,now()-interval '1 day',now()+interval '1 day')`, [A]))
    .length === 0,
);
await as(U.admin, `select moderate_product($1,false)`, [P]);
await cart(U.b2, P, 1);
const o3 = (await as(U.b2, CO, [null]))[0].order_id;
const stockP = async () => (await q('select stock from products where id=$1', [P]))[0].stock;
const before = await stockP();
await err('pembeli lain tak bisa membatalkan', U.b1, 'select buyer_cancel_order($1)', [o3], 'TIDAK_DIIZINKAN');
await as(U.b2, 'select buyer_cancel_order($1)', [o3]);
t('pembeli batal sebelum bayar, stok kembali', (await stockP()) === before + 1);
await err('pesanan batal tak bisa dibatalkan lagi', U.b2, 'select buyer_cancel_order($1)', [o3], 'STATUS_TIDAK_SESUAI');
await cart(U.b2, P, 1);
const o4 = (await as(U.b2, CO, [null]))[0].order_id;
await as(U.b2, 'select submit_payment_proof($1,$2)', [o4, o4 + '/a.webp']);
await err('pembeli tak bisa batal setelah unggah bukti', U.b2, 'select buyer_cancel_order($1)', [o4], 'STATUS_TIDAK_SESUAI');
await as(U.admin, `select moderate_product($1,true,'melanggar')`, [P]);
await cart(U.s2, Q, 1);
await err('beli dari toko sendiri', U.s2, CO, [null], 'STOK_TIDAK_CUKUP');
await as(U.admin, 'select set_user_active($1,false)', [U.s2]);
t(
  'nonaktif: toko tangguh',
  (await q('select status from stores where id=$1', [B]))[0].status === 'ditangguhkan',
);
await err('akun nonaktif tak bisa checkout', U.s2, CO, [null], 'TIDAK_DIIZINKAN');
await err('anon tak bisa checkout', null, CO, [null], 'permission denied');
await err('anon tak baca profil', null, 'select * from profiles', [], 'permission denied');
t(
  'RLS aktif di 12 tabel',
  (
    await q(
      `select count(*)::int c from pg_class where relnamespace='public'::regnamespace and relkind='r' and relrowsecurity`,
    )
  )[0].c === 12,
);
// saved addresses (FR-23)
const ADDR = `insert into addresses(user_id,recipient_name,phone,street,district,city,province,postal_code)
  values($1,'N','0812','Jl. A 1','Kec','Kota','Prov',$2) returning id`;
const a1 = (await as(U.b1, ADDR, [U.b1, '70111']))[0].id;
const a2 = (await as(U.b1, ADDR, [U.b1, '70112']))[0].id;
await err('alamat atas nama orang lain ditolak', U.b1, ADDR, [U.b2, '70111'], 'row-level security');
await err('kode pos asal ditolak', U.b1, ADDR, [U.b1, '7011'], 'check constraint');
await err('anon tak bisa baca alamat', null, 'select * from addresses', [], 'permission denied');
await err('akun nonaktif tak bisa menambah alamat', U.s2, ADDR, [U.s2, '70111'], 'row-level security');
for (const [who, id] of [['pembeli lain', U.b2], ['penjual', U.s1], ['admin', U.admin]])
  t(`alamat tak terlihat ${who}`, (await as(id, 'select * from addresses')).length === 0);
await as(U.b2, `update addresses set street='X'`);
await as(U.b2, 'delete from addresses');
t('alamat tak berubah oleh orang lain', (await q(`select count(*)::int c from addresses where street='Jl. A 1'`))[0].c === 2);
await as(U.b1, 'update addresses set chosen_at=now() + interval \'1 second\' where id=$1', [a1]);
t('yang terakhir dipilih di atas', (await as(U.b1, 'select id from addresses order by chosen_at desc'))[0].id === a1);
await as(U.b1, 'delete from addresses where id=$1', [a2]);
t('pemilik bisa menghapus', (await as(U.b1, 'select * from addresses')).length === 1);
// sizes (FR-18)
const K = await mk(U.s1, 'Kemeja Uji', 80000, 5);
const stockK = async () => (await q('select stock from products where id=$1', [K]))[0].stock;
await q(`insert into product_sizes(product_id,label,stock,sort_order) values($1,'S',2,0),($1,'M',0,1),($1,'L',4,2)`, [K]);
t('stok produk mengikuti jumlah ukuran', (await stockK()) === 6);
await q(`update product_sizes set stock=1 where product_id=$1 and label='L'`, [K]);
t('stok produk ikut turun', (await stockK()) === 3);
const sizesOf = (u, p) => as(u, 'select label from product_sizes where product_id=$1 order by sort_order', [p]);
t('anon melihat ukuran', (await sizesOf(null, K)).map((r) => r.label).join() === 'S,M,L');
await err(
  'penjual tak bisa menulis ukuran langsung',
  U.s1,
  'update product_sizes set stock=99 where product_id=$1',
  [K],
  'permission denied',
);
await err('stok kemeja tak bisa diubah langsung', U.s1, 'update products set stock=50 where id=$1', [K], 'STOK_PER_UKURAN');
await as(U.s1, 'update products set price=81000, stock=3 where id=$1', [K]);
t('harga kemeja tetap bisa diubah', +(await q('select price from products where id=$1', [K]))[0].price === 81000);
await as(U.s1, 'update products set stock=7 where id=$1', [P]);
t('stok produk tanpa ukuran tetap bisa diubah', (await stockP()) === 7);
const orders = async () => (await q('select count(*)::int c from orders'))[0].c;
const ordersBefore = await orders();
await cart(U.b1, K, 1);
await err('checkout kemeja tanpa ukuran ditolak', U.b1, CO, [null], 'STOK_TIDAK_CUKUP');
t('checkout gagal tidak meninggalkan pesanan', (await orders()) === ordersBefore && (await stockK()) === 3);
await as(U.b1, 'delete from cart_items');
// sized cart and orders (T4.1, T4.2). Stock of K now: S 2, M 0, L 1.
const add = (u, p, size, n) => as(u, 'select add_to_cart($1,$2,$3) n', [p, size, n]).then((r) => r[0].n);
const ADD = 'select add_to_cart($1,$2,$3)';
const sizeStock = async (p) =>
  (await q('select label,stock from product_sizes where product_id=$1 order by sort_order,label', [p])).map((r) => r.label + r.stock).join();
await err('ukuran wajib dipilih', U.b1, ADD, [K, '', 1], 'UKURAN_WAJIB');
await err('ukuran asal ditolak', U.b1, ADD, [K, 'XXL', 1], 'UKURAN_WAJIB');
await err('ukuran habis ditolak', U.b1, ADD, [K, 'M', 1], 'STOK_TIDAK_CUKUP');
await err('jumlah nol ditolak', U.b1, ADD, [K, 'S', 0], 'DATA_TIDAK_LENGKAP');
await err('produk sendiri ditolak', U.s1, ADD, [K, 'S', 1], 'PRODUK_SENDIRI');
await err('produk tak ada ditolak', U.b1, ADD, [U.b1, '', 1], 'TIDAK_DITEMUKAN');
await err('anon tak bisa mengisi keranjang', null, ADD, [K, 'S', 1], 'permission denied');
t('barang sama menaikkan jumlah', (await add(U.b1, K, 'S', 1)) === 1 && (await add(U.b1, K, 'S', 1)) === 2);
await err('melebihi stok ukuran ditolak', U.b1, ADD, [K, 'S', 1], 'STOK_TIDAK_CUKUP');
t('jumlah lama tidak berubah', (await as(U.b1, 'select quantity q from cart_items'))[0].q === 2);
t('ukuran lain jadi baris sendiri', (await add(U.b1, K, 'L', 1)) === 1 && (await as(U.b1, 'select * from cart_items')).length === 2);
await as(U.admin, `select moderate_product($1,false)`, [P]);
t('produk tanpa ukuran mengabaikan ukuran', (await add(U.b1, P, 'S', 2)) === 2 && (await as(U.b1, `select * from cart_items where size_label=''`)).length === 1);
await err('kanal pembayaran asal ditolak', U.b1, `select * from checkout('N','08','A','kartu')`, [], 'DATA_TIDAK_LENGKAP');
const stockBefore = await stockP();
const o5 = await as(U.b1, CO, [3 * 81000 + 2 * 100000 + 12000]);
t('checkout berukuran: satu pesanan, total benar', o5.length === 1 && +o5[0].total_amount === 455000);
t('stok tiap ukuran turun', (await sizeStock(K)) === 'S0,M0,L0' && (await stockK()) === 0 && (await stockP()) === stockBefore - 2);
const lines = await as(U.b1, 'select product_name n,size_label z,quantity q from order_items where order_id=$1 order by size_label', [o5[0].order_id]);
t('ukuran tersalin ke pesanan', lines.map((l) => l.z + l.q).join() === '2,L1,S2', JSON.stringify(lines));
const paid = (await as(U.b1, 'select payment_method m,payment_channel c from orders where id=$1', [o5[0].order_id]))[0];
t('metode ikut kanal', paid.m === 'transfer_bank' && paid.c === 'bca');
await q(`delete from product_sizes where product_id=$1 and label='L'`, [K]);
await as(U.b1, 'select buyer_cancel_order($1)', [o5[0].order_id]);
t('batal mengembalikan semua ukuran', (await sizeStock(K)) === 'S2,M0,L1' && (await stockK()) === 3 && (await stockP()) === stockBefore, await sizeStock(K));
// selecting items and changing size in the cart. Stock of K: S 2, M 0, L 1.
const SIZE = 'select change_cart_size($1,$2)';
const inCart = async () =>
  (await as(U.b1, 'select size_label z,quantity n,is_selected s from cart_items order by size_label')).map((r) => r.z + r.n + (r.s ? '+' : '-')).join();
await add(U.b1, K, 'S', 1);
await add(U.b1, P, '', 1);
const kRow = (await as(U.b1, `select id from cart_items where size_label='S'`))[0].id;
t('barang baru tercentang', (await inCart()) === '1+,S1+', await inCart());
await err('ganti ke ukuran habis ditolak', U.b1, SIZE, [kRow, 'M'], 'UKURAN_WAJIB');
await err('ganti ke ukuran asal ditolak', U.b1, SIZE, [kRow, 'XXL'], 'UKURAN_WAJIB');
await err('ganti ukuran keranjang orang lain ditolak', U.b2, SIZE, [kRow, 'L'], 'TIDAK_DITEMUKAN');
await err('anon tak bisa ganti ukuran', null, SIZE, [kRow, 'L'], 'permission denied');
await as(U.b1, SIZE, [kRow, 'L']);
t('ukuran berganti', (await inCart()) === '1+,L1+', await inCart());
await add(U.b1, K, 'S', 1);
await as(U.b1, SIZE, [kRow, 'S']);
t('ukuran yang sama digabung', (await inCart()) === '1+,S2+', await inCart());
await as(U.b1, 'update cart_items set is_selected=false');
await err('checkout tanpa centang ditolak', U.b1, `select * from checkout('N','08','A','bca')`, [], 'KERANJANG_KOSONG');
await add(U.b1, P, '', 1);
t('menambah lagi mencentang barangnya', (await inCart()) === '2+,S2-', await inCart());
const oPick = await as(U.b1, `select * from checkout('N','08','A','bca')`);
t('hanya yang tercentang dipesan', oPick.length === 1 && (await q('select count(*)::int c from order_items where order_id=$1', [oPick[0].order_id]))[0].c === 1);
t('yang tidak tercentang tetap di keranjang', (await inCart()) === 'S2-' && (await sizeStock(K)) === 'S2,M0,L1', await inCart());
await as(U.b1, 'select buyer_cancel_order($1)', [oPick[0].order_id]);
await as(U.b1, 'delete from cart_items');
await add(U.b1, K, 'S', 2);
await add(U.b1, K, 'L', 1);
const o6 = (await as(U.b1, `select * from checkout('N','08','A','dana')`))[0].order_id;
await as(U.b1, 'select submit_payment_proof($1,$2)', [o6, o6 + '/a.webp']);
for (const [a, k] of [['konfirmasi', null], ['kirim', 'RESI2']]) await as(U.s1, 'select seller_update_order($1,$2,null,$3)', [o6, a, k]);
await as(U.b1, 'select confirm_received($1)', [o6]);
t('terjual menghitung semua ukuran', (await q('select sold_count s from products where id=$1', [K]))[0].s === 3);
// save product (T3.3)
const save = (u, over = {}) => {
  const v = { name: 'Kemeja Baru', price: 90000, stock: null, images: [u + '/a.webp', u + '/b.webp'], sizes: [['S', 2], ['M', 3]], id: null, ...over };
  return as(u, `select save_product(1::smallint,$1,'d',$2,$3,$4,$5,$6) id`, [
    v.name, v.price, v.stock, v.images, v.sizes && JSON.stringify(v.sizes.map(([label, stock]) => ({ label, stock }))), v.id,
  ]).then((r) => r[0].id);
};
const refused = (n, promise, m) => promise.then(() => t(n, false, 'tidak ditolak'), (e) => t(n, e.message.includes(m), e.message));
const N = await save(U.s1);
const stockN = async () => (await q('select stock from products where id=$1', [N]))[0].stock;
t('produk berukuran tersimpan', (await sizeStock(N)) === 'S2,M3' && (await stockN()) === 5);
await save(U.s1, { id: N, name: 'Kemeja Ganti', sizes: [['L', 4], ['S', 1]], images: [U.s1 + '/b.webp'] });
t('ukuran diganti sesuai daftar', (await sizeStock(N)) === 'L4,S1' && (await stockN()) === 5);
t('foto diganti sesuai daftar', (await q('select image_path p,is_primary m from product_images where product_id=$1', [N])).map((r) => r.p + r.m).join() === U.s1 + '/b.webptrue');
await refused('ukuran kembar ditolak saat simpan', save(U.s1, { sizes: [['S', 1], ['s ', 1]] }), 'UKURAN_KEMBAR');
await refused('produk berukuran tak bisa jadi tanpa ukuran', save(U.s1, { id: N, sizes: null, stock: 3 }), 'UKURAN_TETAP');
await refused('produk tanpa ukuran tak bisa jadi berukuran', save(U.s1, { id: P }), 'UKURAN_TETAP');
await refused('foto dari folder orang lain ditolak', save(U.s1, { images: [U.s2 + '/a.webp'] }), 'TIDAK_DIIZINKAN');
await refused('foto lebih dari 8 ditolak', save(U.s1, { images: Array(9).fill(U.s1 + '/a.webp') }), 'FOTO_TERLALU_BANYAK');
await refused('stok kosong ditolak', save(U.s1, { sizes: null }), 'DATA_TIDAK_LENGKAP');
await refused('pembeli tak bisa menyimpan produk', save(U.b1), 'TOKO_BELUM_AKTIF');
const X = (await q(`insert into products(store_id,category_id,name,price,stock) values($1,1,'Punya toko dua',1000,1) returning id`, [B]))[0].id;
await refused('produk toko lain tak bisa diubah', save(U.s1, { id: X, sizes: null, stock: 1 }), 'TIDAK_DITEMUKAN');
t('gagal simpan tidak mengubah apa pun', (await sizeStock(N)) === 'L4,S1' && (await q('select name from products where id=$1', [N]))[0].name === 'Kemeja Ganti');
await as(U.s1, 'delete from products where id=$1', [N]);
await q('delete from products where id=$1', [X]);
await q('delete from order_items where product_id=$1', [K]);
await as(U.admin, `select moderate_product($1,true,'cek')`, [K]);
t('ukuran produk diblokir tak terlihat', (await sizesOf(null, K)).length === 0);
const lastStock = await stockK();
await q('delete from product_sizes where product_id=$1', [K]);
t('ukuran habis dihapus, stok tetap', (await stockK()) === lastStock);
await q(`insert into product_sizes(product_id,label,stock) values($1,'S',3)`, [K]);
for (const [name, values, message] of [
  ['ukuran kembar ditolak', `($1,'S',1)`, 'duplicate'],
  ['stok ukuran negatif ditolak', `($1,'M',-1)`, 'check constraint'],
  ['label ukuran kosong ditolak', `($1,' ',1)`, 'check constraint'],
])
  await q(`insert into product_sizes(product_id,label,stock) values${values}`, [K]).then(
    () => t(name, false, 'tidak ditolak'),
    (e) => t(name, e.message.includes(message), e.message),
  );
await as(U.s1, 'delete from products where id=$1', [K]);
t('hapus produk ikut menghapus ukuran', (await q('select * from product_sizes where product_id=$1', [K])).length === 0);
// sample data
const D = JSON.parse(readFileSync(R + '/supabase/tests/fixtures.json'));
const id = {};
for (const s of D.stores) {
  const u = (await q(`insert into auth.users(raw_user_meta_data) values('{}') returning id`))[0].id;
  id[s.key] = (
    await q(
      `insert into stores(owner_id,name,slug,city,address,contact_phone,payment_info,shipping_fee,description,status) values($1,$2::text,replace(lower($2::text),' ','-'),$3,$4,$5,$6,$7,$8,'aktif') returning id`,
      [u, s.name, s.city, s.address, s.contact_phone, s.payment_info, s.shipping_fee, s.description],
    )
  )[0].id;
}
for (const p of D.products) {
  const product = await q(
    `insert into products(store_id,category_id,name,description,price,stock) select $1,id,$2,$3,$4,$5 from categories where slug=$6 returning id`,
    [id[p.store], p.name, p.description, p.price, p.stock, p.category],
  );
  for (const [order, size] of (p.sizes ?? []).entries())
    await q('insert into product_sizes(product_id,label,stock,sort_order) values($1,$2,$3,$4)', [
      product[0].id,
      size.label,
      size.stock,
      order,
    ]);
}
t(
  'data demo masuk katalog',
  (await as(null, `select count(*)::int c from catalog_products where store_name in (${D.stores.map((s) => `'${s.name}'`).join(', ')})`))[0].c === D.products.length,
);
const sized = await q(`select p.name, p.stock, sum(z.stock)::int total from products p join product_sizes z on z.product_id=p.id
  where p.name like 'Kemeja Sasirangan%' or p.name like 'Setelan Panjang%' group by p.id`);
t(
  'ukuran demo: semua baju, stok sesuai berkas seed',
  sized.length === D.products.filter((p) => p.sizes).length &&
    sized.every((s) => s.stock === s.total && s.stock === D.products.find((p) => p.name === s.name).stock),
);
// favorites, product details and catalog filters
const fav = (u, pid, owner = u) => as(u, 'insert into favorites(user_id, product_id) values($1,$2) returning 1', [owner, pid]);
const FAV = (await q(`select id from catalog_products limit 1`))[0].id;
await fav(U.b1, FAV);
t('favorit tersimpan', (await as(U.b1, 'select 1 from favorites')).length === 1);
t('favorit orang lain tak terlihat', (await as(U.b2, 'select 1 from favorites')).length === 0);
await fav(U.b2, FAV, U.b1).then(
  () => t('favorit atas nama orang lain ditolak', false, 'tidak ditolak'),
  (e) => t('favorit atas nama orang lain ditolak', e.message.includes('row-level'), e.message),
);
t('hapus favorit orang lain tidak berefek', (await as(U.b2, 'delete from favorites returning 1')).length === 0);
await as(null, 'select 1 from favorites').then(
  () => t('tamu tak bisa membaca favorit', false, 'tidak ditolak'),
  (e) => t('tamu tak bisa membaca favorit', e.message.includes('permission denied'), e.message),
);

const detail = (u, over) => {
  const v = { id: null, material: 'Katun', care: 'Cuci tangan', color: 'Merah', motif: 'Gigi Haruan', sku: 'ab-1', ...over };
  return as(
    u,
    `select save_product($1::smallint,'Selendang Uji Rincian','Deskripsi uji',1000,2,$2,null,$8,$3,$4,$5,$6,$7) id`,
    [1, [u + '/a.jpg'], v.material, v.care, v.color, v.motif, v.sku, v.id],
  ).then((r) => r[0].id);
};
const DP = await detail(U.s1);
const row = async () => (await q('select material, care, color, motif, sku from products where id=$1', [DP]))[0];
t('rincian tersimpan, SKU huruf besar', (await row()).sku === 'AB-1' && (await row()).color === 'Merah');
await detail(U.s1, { id: DP, material: null, motif: '' });
t('NULL tidak mengubah, teks kosong mengosongkan', (await row()).material === 'Katun' && (await row()).motif === null);
await detail(U.s1, { sku: 'AB-1' }).then(
  () => t('SKU kembar dalam satu toko ditolak', false, 'tidak ditolak'),
  (e) => t('SKU kembar dalam satu toko ditolak', e.message.includes('SKU_DIPAKAI'), e.message),
);
const view = (await as(null, 'select kind, sold_out, color, ready_sizes from catalog_products where id=$1', [DP]))[0];
t('katalog memuat jenis, warna, dan status stok', view.kind === 'Selendang' && view.sold_out === false && view.color === 'Merah');
const options = async (category) => (await as(null, 'select catalog_filter_options($1) o', [category]))[0].o;
const all = await options(null);
t(
  'pilihan filter berisi jenis, toko, warna, dan ukuran',
  all.types.some((x) => x.name === 'Selendang') && all.colors.includes('Merah') && all.stores.length > 0 && Array.isArray(all.sizes),
);
t('pilihan filter mengikuti kategori', (await options('tidak-ada')).types.length === 0);
console.log(`\n${ok} lulus, ${bad} gagal`);
process.exit(bad ? 1 : 0);
