import type { CatalogProduct } from "@/features/katalog/types";
import { ProductCard } from "./product-card";

export function ProductGrid({ products, dense = false }: { products: CatalogProduct[]; dense?: boolean }) {
  return (
    <ul className={`grid grid-cols-2 gap-x-4 gap-y-8 sm:grid-cols-3 ${dense ? "lg:grid-cols-4" : "xl:grid-cols-4"}`}>
      {products.map((product) => (
        <li key={product.id} className="min-w-0">
          <ProductCard product={product} />
        </li>
      ))}
    </ul>
  );
}

/** Buyable products first, then sold-out ones under their own heading. */
export function ProductLists({ products, dense = false }: { products: CatalogProduct[]; dense?: boolean }) {
  const ready = products.filter((product) => product.stock > 0);
  const soldOut = products.filter((product) => product.stock === 0);
  return (
    <>
      {ready.length > 0 && <ProductGrid products={ready} dense={dense} />}
      {soldOut.length > 0 && (
        <section className={ready.length > 0 ? "mt-10 border-t border-garis-halus pt-6" : ""}>
          <h2 className="text-xl font-medium">Stok habis</h2>
          <p className="mb-4 text-abu">Produk ini belum bisa dibeli.</p>
          <ProductGrid products={soldOut} dense={dense} />
        </section>
      )}
    </>
  );
}

export function ProductGridSkeleton({ count = 8 }: { count?: number }) {
  return (
    <div role="status">
      <span className="sr-only">Memuat produk...</span>
      <div aria-hidden="true" className="grid animate-pulse grid-cols-2 gap-x-4 gap-y-8 sm:grid-cols-3 xl:grid-cols-4">
        {Array.from({ length: count }, (_, index) => (
          <div key={index}>
            <div className="aspect-square rounded-kartu bg-pil" />
            <div className="space-y-3 pt-3">
              <div className="h-5 w-2/3 rounded bg-pil" />
              <div className="h-5 rounded bg-pil" />
              <div className="h-12 rounded-full bg-pil" />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
