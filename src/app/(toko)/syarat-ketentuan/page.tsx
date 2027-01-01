import type { Metadata } from "next";
import { InfoPage, type InfoSection } from "@/components/info-page";

export const metadata: Metadata = { title: "Syarat dan Ketentuan" };

const sections: InfoSection[] = [
  {
    title: "Pemesanan dan pembayaran",
    points: [
      "Satu pesanan dibuat untuk setiap toko.",
      "Pembeli mentransfer langsung ke rekening toko lalu mengunggah bukti. Selaris tidak menampung uang.",
      "Pembeli bisa membatalkan pesanan selama belum mengunggah bukti pembayaran.",
    ],
  },
  {
    title: "Pengiriman",
    points: [
      "Ongkos kirim ditetapkan setiap toko.",
      "Penjual mengirim barang dan mengisi nomor resi.",
    ],
  },
  {
    title: "Toko dan produk",
    points: [
      "Toko diperiksa admin sebelum produknya tampil.",
      "Admin bisa memblokir produk atau menonaktifkan toko yang melanggar.",
      "Ulasan hanya bisa ditulis setelah pesanan selesai.",
    ],
  },
];

export default function TermsPage() {
  return (
    <InfoPage
      title="Syarat dan Ketentuan"
      intro="Draf untuk proyek kuliah, belum ditinjau ahli hukum. Di versi awal ini pembayarannya simulasi dan barangnya tidak dikirim."
      sections={sections}
    />
  );
}
