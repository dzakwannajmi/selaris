import Link from "next/link";
import { button } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";

/** Also shown for orders and products of other stores, so nobody learns that they exist. */
export default function DashboardNotFound() {
  return (
    <EmptyState as="h1" title="Halaman ini tidak ditemukan.">
      <p>Pesanan atau produk ini tidak ada di toko Anda.</p>
      <Link href="/mitra" className={button.primary}>Buka ringkasan toko</Link>
    </EmptyState>
  );
}
