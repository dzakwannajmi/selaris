import type { Metadata } from "next";
import { InfoPage, type InfoSection } from "@/components/info-page";

export const metadata: Metadata = { title: "Disclaimer" };

const sections: InfoSection[] = [
  {
    title: "Isi website",
    points: [
      "Toko, produk, harga, stok, dan rincian produk adalah data contoh.",
      "Gambar produk masih ilustrasi, bukan foto barang. Sebagian dibuat dengan AI.",
    ],
  },
  {
    title: "Transaksi",
    points: [
      "Belum ada pesanan atau pembayaran yang diproses.",
      "Jangan mentransfer uang ke rekening mana pun atas nama Selaris.",
    ],
  },
  {
    title: "Merek pihak lain",
    points: [
      "Logo bank, dompet digital, kartu, jasa pengiriman, dan media sosial hanya contoh tampilan.",
      "Merek tersebut milik pemiliknya masing-masing dan tidak bekerja sama dengan Selaris.",
    ],
  },
];

export default function DisclaimerPage() {
  return (
    <InfoPage
      title="Disclaimer"
      intro="Selaris adalah proyek mata kuliah E-Commerce, bukan toko sungguhan."
      sections={sections}
    />
  );
}
