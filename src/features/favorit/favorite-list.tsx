"use client";

import Link from "next/link";
import { ProductGrid, ProductGridSkeleton } from "@/components/product-grid";
import { button } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import type { CatalogProduct } from "@/features/katalog/types";
import { useFavoriteAccount, useFavorites } from "./store";

export function FavoriteList({ products }: { products: CatalogProduct[] }) {
  const ids = useFavorites();
  const guest = useFavoriteAccount() === null;
  if (ids === null) return <ProductGridSkeleton />;

  const byId = new Map(products.map((product) => [product.id, product]));
  const saved = ids.flatMap((id) => byId.get(id) ?? []);

  if (saved.length === 0) {
    return (
      <EmptyState title="Belum ada favorit.">
        <p>Tekan ikon hati pada produk untuk menyimpannya di sini.</p>
        <Link href="/katalog" className={button.primary}>Lihat katalog</Link>
      </EmptyState>
    );
  }
  return (
    <>
      {guest && <p className="mb-6 text-abu">Tersimpan di browser ini. Masuk supaya ikut akun Anda.</p>}
      <ProductGrid products={saved} dense />
    </>
  );
}
