import type { Metadata } from "next";
import { InfoPage, type InfoSection } from "@/components/info-page";

export const metadata: Metadata = { title: "Tips Belanja" };

const sections: InfoSection[] = [
  {
    title: "Sebelum memesan",
    points: [
      "Cek stok di halaman produk. Produk yang habis ditandai \"Habis\".",
      "Untuk kemeja, buka \"Panduan ukuran\" sebelum memilih ukuran.",
      "Baca \"Informasi produk\" untuk bahan dan cara merawatnya.",
      "Perhatikan kota pengrajin dan ongkos kirim toko.",
    ],
  },
  {
    title: "Saat membayar, setelah pemesanan dibuka",
    points: [
      "Bayar hanya ke rekening yang tampil pada instruksi pesananmu.",
      "Unggah bukti bayar, lalu pantau status pesanan.",
      "Jangan berikan PIN, kata sandi, atau kode OTP kepada siapa pun.",
    ],
  },
];

export default function ShoppingTipsPage() {
  return (
    <InfoPage
      title="Tips Belanja"
      intro="Hal yang perlu dicek sebelum dan sesudah memesan. Di versi awal ini pembayarannya simulasi dan barangnya tidak dikirim."
      sections={sections}
    />
  );
}
