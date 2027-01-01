import type { Metadata } from "next";
import { InfoPage, type InfoSection } from "@/components/info-page";

export const metadata: Metadata = { title: "Tentang Selaris" };

const sections: InfoSection[] = [
  {
    title: "Yang kami lakukan",
    points: [
      "Mempertemukan pembeli dengan toko pengrajin di Kalimantan Selatan.",
      "Memeriksa setiap toko sebelum produknya tampil.",
      "Menampilkan kota asal dan nama toko pada setiap produk.",
    ],
  },
  {
    title: "Versi saat ini",
    points: [
      "Toko, produk, dan harga masih data contoh.",
      "Pesanan bisa dicoba dari keranjang sampai selesai, tetapi pembayarannya simulasi dan barangnya tidak dikirim.",
    ],
  },
];

export default function AboutPage() {
  return (
    <InfoPage
      title="Tentang Selaris"
      intro="Selaris adalah marketplace kerajinan Kalimantan Selatan: sasirangan, anyaman purun, dan rotan. Website ini dibuat sebagai proyek mata kuliah E-Commerce."
      sections={sections}
    />
  );
}
