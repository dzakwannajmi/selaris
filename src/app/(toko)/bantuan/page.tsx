import type { Metadata } from "next";
import { InfoPage, type InfoSection } from "@/components/info-page";

export const metadata: Metadata = { title: "Bantuan" };

const sections: InfoSection[] = [
  {
    title: "Bagaimana mencari produk?",
    points: [
      "Ketik nama produk di kolom cari, atau buka katalog lalu pakai filter.",
      "Tombol \"Urutkan\" mengurutkan hasil menurut yang terbaru atau harga.",
    ],
  },
  {
    title: "Bagaimana menyimpan produk favorit?",
    points: [
      "Tekan ikon hati pada produk, lalu buka ikon hati di bagian atas halaman.",
      "Daftar favorit tersimpan di browser ini saja.",
    ],
  },
  {
    title: "Apakah saya sudah bisa memesan?",
    points: [
      "Bisa, setelah masuk ke akun. Masukkan barang ke keranjang, isi alamat, lalu pilih cara membayar.",
      "Pembayarannya simulasi. Jangan mengirim uang sungguhan, dan barangnya tidak dikirim.",
    ],
  },
  {
    title: "Apakah pesanan bisa dibatalkan?",
    points: [
      "Pesanan bisa dibatalkan selama bukti pembayaran belum diunggah.",
    ],
  },
  {
    title: "Bagaimana cara membuka toko?",
    points: [
      "Masuk ke akun, tekan \"Buka toko\" di bagian atas halaman, lalu isi data toko.",
      "Admin memeriksa toko dulu. Setelah disetujui, produk bisa ditambah dari dashboard toko.",
    ],
  },
];

export default function HelpPage() {
  return (
    <InfoPage
      title="Bantuan"
      intro="Pertanyaan yang sering muncul saat memakai Selaris."
      sections={sections}
    />
  );
}
