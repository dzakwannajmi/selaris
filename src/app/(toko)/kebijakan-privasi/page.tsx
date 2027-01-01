import type { Metadata } from "next";
import { InfoPage, type InfoSection } from "@/components/info-page";

export const metadata: Metadata = { title: "Kebijakan Privasi" };

const sections: InfoSection[] = [
  {
    title: "Data yang disimpan",
    points: [
      "Akun: nama, email, kata sandi (dikelola layanan autentikasi), dan nomor telepon jika diisi.",
      "Alamat tersimpan: nama penerima, nomor telepon, dan alamat, sampai Anda menghapusnya.",
      "Pesanan: nama penerima, nomor telepon, alamat kirim, catatan, dan gambar bukti pembayaran.",
      "Toko: nama, kota, alamat, nomor kontak, dan informasi rekening.",
    ],
  },
  {
    title: "Siapa yang bisa melihat",
    points: [
      "Alamat dan nomor kontak toko terlihat oleh semua pengunjung.",
      "Alamat tersimpan hanya muncul di akun Anda. Penjual baru melihatnya setelah Anda memesan di tokonya.",
      "Data penerima dan bukti pembayaran hanya untuk pembeli, penjual pesanan itu, dan admin.",
      "Nama pembeli tidak ditampilkan pada ulasan.",
    ],
  },
  {
    title: "Penggunaan",
    points: [
      "Data dipakai untuk memproses pesanan dan menjaga keamanan akun.",
      "Selaris tidak menjual data pribadi.",
    ],
  },
];

export default function PrivacyPage() {
  return (
    <InfoPage
      title="Kebijakan Privasi"
      intro="Draf untuk proyek kuliah, belum ditinjau ahli hukum. Pembayaran di versi awal ini simulasi, jadi tidak ada data kartu atau rekening yang diminta."
      sections={sections}
    />
  );
}
