import Link from "next/link";
import { FavoriteButton } from "@/features/favorit/favorite-button";
import { OrderButton } from "@/features/katalog/order-button";
import type { CatalogProduct } from "@/features/katalog/types";
import { formatRupiah } from "@/lib/format";
import { shortCity } from "@/lib/kota";
import { ProductImage } from "./product-image";

export function ProductCard({ product, priority = false }: { product: CatalogProduct; priority?: boolean }) {
  const soldOut = product.stock === 0;
  // On wide cards the button sits beside the price, so these lines leave room for it.
  const beside = soldOut ? "@min-[13rem]:pr-32" : "@min-[13rem]:pr-24";
  const { id, name, price, stock, sizes, storeName, categorySlug, photos } = product;
  return (
    <div className="@container relative flex h-full flex-col">
      <Link href={`/produk/${product.id}`} className="flex flex-1 flex-col">
        <span className="relative block aspect-square overflow-hidden rounded-kartu bg-pil">
          <span className={`block size-full ${soldOut ? "opacity-60 grayscale" : ""}`}>
            <ProductImage
              product={product}
              priority={priority}
              sizes="(min-width: 1024px) 290px, (min-width: 640px) 30vw, 45vw"
            />
          </span>
          {soldOut && (
            <span className="absolute top-2 left-2 rounded-md bg-abu px-2.5 py-1 text-sm leading-none text-kapas">Habis</span>
          )}
        </span>
        <span className="flex flex-1 flex-col pt-3">
          <span className="line-clamp-2 text-sm leading-tight text-abu">{storeName}</span>
          <span className="mt-1 mb-2 line-clamp-2 leading-snug font-medium">{name}</span>
          <span className={`mt-auto leading-tight font-semibold ${beside}`}>{formatRupiah(price)}</span>
          <span className={`mt-0.5 text-sm leading-tight text-abu ${beside}`}>{shortCity(product.city)}</span>
        </span>
      </Link>
      <FavoriteButton
        id={id}
        name={name}
        className="absolute top-1 right-1 size-11 rounded-full bg-kapas bg-clip-content p-1"
      />
      <OrderButton product={{ id, name, price, stock, sizes, storeName, categorySlug, photos }} />
    </div>
  );
}
