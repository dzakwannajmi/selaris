/** Sign-in service codes in plain Indonesian. The raw message is never shown. */
const AUTH_MESSAGES: Record<string, string> = {
  invalid_credentials: "Email atau kata sandi salah.",
  user_already_exists: "Email ini sudah terdaftar. Silakan masuk.",
  email_exists: "Email ini sudah terdaftar. Silakan masuk.",
  email_address_invalid: "Email ini tidak bisa dipakai. Coba email lain.",
  email_not_confirmed: "Email belum dikonfirmasi. Buka tautan yang kami kirim ke email Anda.",
  weak_password: "Kata sandi terlalu mudah ditebak. Coba yang lebih panjang.",
  over_request_rate_limit: "Terlalu banyak percobaan. Tunggu beberapa menit, lalu coba lagi.",
  same_password: "Pakai kata sandi yang berbeda dari sebelumnya.",
  signup_disabled: "Pendaftaran sedang ditutup.",
  user_banned: "Akun ini dinonaktifkan.",
};

export function authMessage(code: string | undefined): string {
  return (code && AUTH_MESSAGES[code]) || "Belum berhasil. Periksa koneksi, lalu coba lagi.";
}

/** Codes raised by the database functions in supabase/migrations. */
const DATABASE_MESSAGES: Record<string, string> = {
  STOK_TIDAK_CUKUP: "Jumlahnya melebihi stok yang tersisa.",
  HARGA_BERUBAH: "Harga atau ongkir baru saja berubah. Periksa lagi totalnya.",
  KERANJANG_KOSONG: "Keranjang masih kosong.",
  DATA_TIDAK_LENGKAP: "Lengkapi kolom yang wajib diisi.",
  UKURAN_WAJIB: "Pilih ukuran yang tersedia dulu.",
  UKURAN_KEMBAR: "Ada ukuran yang ditulis dua kali.",
  UKURAN_TETAP: "Produk yang sudah ada tidak bisa diganti antara berukuran dan tanpa ukuran. Buat produk baru.",
  PRODUK_SENDIRI: "Ini produk toko Anda sendiri, jadi tidak bisa dibeli dengan akun ini.",
  NAMA_TOKO_DIPAKAI: "Nama toko sudah dipakai. Coba nama lain.",
  SUDAH_PUNYA_TOKO: "Akun ini sudah punya toko.",
  SKU_DIPAKAI: "Kode barang ini sudah dipakai produk lain di toko Anda.",
  TOKO_BELUM_AKTIF: "Toko belum aktif, jadi produknya belum bisa diubah.",
  FOTO_WAJIB: "Tambahkan minimal satu foto.",
  FOTO_TERLALU_BANYAK: "Paling banyak 8 foto.",
  STOK_PER_UKURAN: "Stok produk ini diatur per ukuran.",
  ALASAN_WAJIB: "Tulis alasannya.",
  RESI_WAJIB: "Isi nomor resi.",
  STATUS_TIDAK_SESUAI: "Status sudah berubah. Muat ulang halaman.",
  TIDAK_DIIZINKAN: "Akun ini tidak punya akses untuk tindakan tersebut.",
  TIDAK_DITEMUKAN: "Data tidak ditemukan.",
};

export function databaseMessage(error: { message: string }): string {
  return DATABASE_MESSAGES[error.message] ?? "Belum berhasil. Periksa koneksi, lalu coba lagi.";
}
