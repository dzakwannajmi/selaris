import Link from "next/link";
import { button } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";

export default function ShopNotFound() {
  return (
    <div className="wadah py-16">
      <EmptyState as="h1" title="Halaman ini tidak ditemukan.">
        <p>Produk atau toko mungkin sudah tidak tersedia.</p>
        <Link href="/katalog" className={button.primary}>Lihat katalog</Link>
      </EmptyState>
    </div>
  );
}
