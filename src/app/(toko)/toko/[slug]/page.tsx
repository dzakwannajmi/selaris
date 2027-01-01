import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { PinIcon } from "@/components/icons";
import { ProductLists } from "@/components/product-grid";
import { StoreAvatar } from "@/components/store-avatar";
import { Breadcrumb } from "@/components/ui/breadcrumb";
import { EmptyState } from "@/components/ui/empty-state";
import { getStore, getStoreProducts, getStores } from "@/features/katalog/queries";
import { StoreRating } from "@/features/katalog/store-rating";

/* After a change the page waits for the new catalog. An instant shell would first show the old one. */
export const instant = false;

export async function generateStaticParams() {
  const slugs = (await getStores()).map(({ slug }) => slug);
  // Cache Components needs at least one entry. An empty shop gets a placeholder, which ends in "not found".
  return (slugs.length ? slugs : ["kosong"]).map((slug) => ({ slug }));
}

export async function generateMetadata({ params }: PageProps<"/toko/[slug]">): Promise<Metadata> {
  const store = await getStore(params.then(({ slug }) => slug));
  return store ? { title: store.name, description: store.description } : { title: "Toko tidak ditemukan" };
}

export default async function StorePage({ params }: PageProps<"/toko/[slug]">) {
  const store = await getStore(params.then(({ slug }) => slug));
  if (!store) notFound();
  const products = await getStoreProducts(store.slug);

  return (
    <>
      <Breadcrumb items={[{ label: "Beranda", href: "/" }, { label: "Katalog", href: "/katalog" }, { label: store.name }]} />
      <div className="wadah pt-7">
        <header className="flex flex-col gap-5 rounded-kartu bg-kartu p-6 sm:flex-row sm:items-center">
          <StoreAvatar name={store.name} className="size-20 text-2xl" />
          <div>
            <h1 className="text-2xl leading-tight font-medium md:text-[1.75rem]">{store.name}</h1>
            <p className="mt-1 flex items-center gap-1.5 text-abu"><PinIcon className="size-4" /> {store.city}</p>
            <StoreRating average={store.ratingAvg} count={store.ratingCount} />
            <p className="mt-2 max-w-2xl">{store.description}</p>
          </div>
        </header>
        <h2 className="mt-10 mb-5 text-2xl font-medium">
          Produk toko ini <span className="font-normal text-abu">({products.length})</span>
        </h2>
        {products.length > 0 ? <ProductLists products={products} dense /> : <EmptyState title="Toko ini belum punya produk." />}
      </div>
    </>
  );
}
