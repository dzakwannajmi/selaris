import type { Metadata } from "next";
import { Breadcrumb } from "@/components/ui/breadcrumb";
import { FavoriteList } from "@/features/favorit/favorite-list";
import { getAllProducts } from "@/features/katalog/queries";

export const metadata: Metadata = { title: "Favorit" };

export default async function FavoritesPage() {
  const products = await getAllProducts();
  return (
    <>
      <Breadcrumb items={[{ label: "Beranda", href: "/" }, { label: "Favorit" }]} />
      <div className="wadah pt-8">
        <h1 className="mb-6 text-2xl font-medium">Favorit saya</h1>
        <FavoriteList products={products} />
      </div>
    </>
  );
}
