import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { PageTitle } from "@/components/ui/page-title";
import { getCategories } from "@/features/katalog/queries";
import { ProductForm } from "@/features/produk/product-form";
import { requireStore } from "@/features/toko/my-store";

export const metadata: Metadata = { title: "Tambah produk" };

export default function NewProductPage() {
  return (
    <div className="grid max-w-3xl gap-6">
      <PageTitle title="Tambah produk" />
      <Suspense fallback={<p role="status" className="py-16 text-center text-abu">Memuat formulir...</p>}>
        <NewProduct />
      </Suspense>
    </div>
  );
}

async function NewProduct() {
  const { userId, store } = await requireStore("/mitra/produk/baru");
  // The list explains why nothing can be added.
  if (store.status !== "aktif") redirect("/mitra/produk");
  const categories = await getCategories();
  return (
    <ProductForm
      ownerId={userId}
      categories={categories}
      draft={{ id: null, name: "", category: "", description: "", material: "", color: "", motif: "", care: "", sku: "", price: "", stock: "", sizes: [], photos: [] }}
    />
  );
}
