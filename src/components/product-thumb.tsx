import Image from "next/image";
import type { CategorySlug } from "@/features/katalog/types";
import { ProductIllustration } from "./product-illustration";

type ProductThumbProps = { name: string; category: CategorySlug; photo: string | null; className?: string; sizes?: string };

/** Small square picture beside a product's name, so it needs no alternative text of its own. */
export function ProductThumb({ name, category, photo, className = "size-20", sizes = "96px" }: ProductThumbProps) {
  return (
    <span aria-hidden="true" className={`relative block shrink-0 overflow-hidden rounded-kontrol bg-pil ${className}`}>
      {photo ? (
        <Image src={photo} alt="" fill sizes={sizes} className="object-cover" />
      ) : (
        <ProductIllustration name={name} category={category} />
      )}
    </span>
  );
}
