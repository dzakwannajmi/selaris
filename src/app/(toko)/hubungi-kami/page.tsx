import type { Metadata } from "next";
import { InfoPage, type InfoSection } from "@/components/info-page";

export const metadata: Metadata = { title: "Hubungi Kami" };

const sections: InfoSection[] = [
  {
    title: "Sementara ini",
    points: [
      "Alamat email dan nomor kontak akan dicantumkan di halaman ini setelah ditetapkan tim.",
      "Untuk cara memakai website, lihat halaman Bantuan.",
    ],
  },
];

export default function ContactPage() {
  return (
    <InfoPage
      title="Hubungi Kami"
      intro="Kontak resmi Selaris belum tersedia."
      sections={sections}
    />
  );
}
