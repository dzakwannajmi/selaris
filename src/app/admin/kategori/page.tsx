import type { Metadata } from "next";
import { Suspense } from "react";
import { PageTitle } from "@/components/ui/page-title";
import { CategoryForm } from "@/features/admin/category-form";
import { getCategoriesForAdmin } from "@/features/admin/queries";
import { requireRole } from "@/features/akun/session";

export const metadata: Metadata = { title: "Kategori" };

export default function AdminCategoriesPage() {
  return (
    <div className="grid gap-5">
      <PageTitle title="Kategori" />
      <Suspense fallback={<p role="status" className="py-16 text-center text-abu">Memuat kategori...</p>}>
        <Categories />
      </Suspense>
    </div>
  );
}

async function Categories() {
  await requireRole("admin", "/admin/kategori");
  const categories = await getCategoriesForAdmin();
  return (
    <div className="grid max-w-2xl gap-5">
      <ul className="grid gap-4">
        {categories.map((category) => (
          <li key={category.id} className="rounded-kartu border border-garis-halus p-4 md:p-6">
            <p className="mb-3 text-abu">{category.productCount} produk, alamat: /katalog?kategori={category.slug}</p>
            <CategoryForm category={category} />
          </li>
        ))}
      </ul>
      <section aria-labelledby="tambah" className="rounded-kartu bg-kartu p-4 md:p-6">
        <h2 id="tambah" className="text-lg font-medium">Kategori baru</h2>
        <p className="mb-4 text-abu">Tampil di beranda setelah ada produknya. Alamatnya dibuat dari nama dan tidak bisa diubah.</p>
        <CategoryForm />
      </section>
    </div>
  );
}
