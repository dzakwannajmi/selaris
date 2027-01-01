import type { CatalogProduct } from "@/features/katalog/types";
import { Carousel } from "./carousel";
import { ProductCard } from "./product-card";

export function RecommendationRow({ title, products }: { title: string; products: CatalogProduct[] }) {
  if (products.length === 0) return null;
  return (
    <section className="wadah pt-16">
      <h2 className="mb-6 text-center text-2xl font-medium md:text-3xl">{title}</h2>
      <Carousel label={title}>
        {products.map((product) => (
          <li key={product.id}>
            <ProductCard product={product} />
          </li>
        ))}
      </Carousel>
    </section>
  );
}
