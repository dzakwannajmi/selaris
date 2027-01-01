import Image from "next/image";
import type { CatalogProduct } from "@/features/katalog/types";
import { ProductIllustration } from "./product-illustration";

export function ProductImage({
  product,
  sizes,
  priority = false,
}: {
  product: Pick<CatalogProduct, "name" | "categorySlug" | "photos">;
  sizes: string;
  priority?: boolean;
}) {
  const photo = product.photos.at(0);
  return (
    <>
      {photo ? (
        <Image src={photo.url} alt={product.name} fill sizes={sizes} preload={priority} className="object-cover" />
      ) : (
        <>
          <ProductIllustration name={product.name} category={product.categorySlug} />
          <PictureNote className="bottom-1.5" />
        </>
      )}
    </>
  );
}

/** Goes on the drawing of a product that has no picture yet. */
export function PictureNote({ className }: { className: string }) {
  return (
    <span
      className={`absolute left-1/2 -translate-x-1/2 rounded-full bg-kapas/90 px-2.5 py-0.5 text-sm leading-5 whitespace-nowrap text-abu ${className}`}
    >
      Foto menyusul
    </span>
  );
}
