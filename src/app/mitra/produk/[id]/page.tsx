import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import { Suspense } from "react";
import { z } from "zod";
import { PageTitle } from "@/components/ui/page-title";
import { getCategories } from "@/features/katalog/queries";
import { ProductForm } from "@/features/produk/product-form";
import { getStoreProduct } from "@/features/produk/queries";
import { requireStore } from "@/features/toko/my-store";

export const metadata: Metadata = { title: "Ubah produk" };

export default function EditProductPage({ params }: PageProps<"/mitra/produk/[id]">) {
  return (
    <div className="grid max-w-3xl gap-6">
      <PageTitle title="Ubah produk" />
      <Suspense fallback={<p role="status" className="py-16 text-center text-abu">Memuat produk...</p>}>
        <EditProduct params={params} />
      </Suspense>
    </div>
  );
}

async function EditProduct({ params }: Pick<PageProps<"/mitra/produk/[id]">, "params">) {
  const { id } = await params;
  const { userId, store } = await requireStore(`/mitra/produk/${id}`);
  if (store.status !== "aktif") redirect("/mitra/produk");
  const [product, categories] = await Promise.all([
    z.uuid().safeParse(id).success ? getStoreProduct(store.id, id) : null,
    getCategories(),
  ]);
  if (!product) notFound();
  return <ProductForm ownerId={userId} categories={categories} draft={{ ...product, price: String(product.price), stock: String(product.stock) }} />;
}
