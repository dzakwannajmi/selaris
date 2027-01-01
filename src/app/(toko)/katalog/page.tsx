import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { ProductGridSkeleton, ProductLists } from "@/components/product-grid";
import { Breadcrumb } from "@/components/ui/breadcrumb";
import { button } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { ActiveFilters, type Chip } from "@/features/katalog/active-filters";
import { FilterPanel } from "@/features/katalog/filter-panel";
import { Pagination } from "@/components/ui/pagination";
import { getCategories } from "@/features/katalog/queries";
import { catalogHref, keepKnown, parseCatalogFilter, type CatalogFilter } from "@/features/katalog/schema";
import { getFilterOptions, searchCatalog } from "@/features/katalog/search";
import { SortMenu } from "@/features/katalog/sort-menu";
import type { Category, FilterOptions } from "@/features/katalog/types";
import { formatRupiah } from "@/lib/format";

export const metadata: Metadata = { title: "Katalog" };

export default function CatalogPage({ searchParams }: PageProps<"/katalog">) {
  return (
    <Suspense
      fallback={
        <div className="wadah py-10">
          <ProductGridSkeleton />
        </div>
      }
    >
      <Catalog searchParams={searchParams} />
    </Suspense>
  );
}

async function Catalog({ searchParams }: Pick<PageProps<"/katalog">, "searchParams">) {
  const { filter: asked, priceError } = parseCatalogFilter(await searchParams);
  const categories = await getCategories();
  const kategori = categories.some((item) => item.slug === asked.kategori) ? asked.kategori : null;
  const options = await getFilterOptions(kategori);
  const filter = keepKnown({ ...asked, kategori }, options);
  const result = priceError ? null : await searchCatalog(filter);
  const category = categories.find((item) => item.slug === filter.kategori);
  const chips = activeFilters(filter, options, category);
  const title = filter.q ? `Hasil untuk "${filter.q}"` : (category?.name ?? "Semua produk");

  return (
    <>
      <Breadcrumb
        items={[
          { label: "Beranda", href: "/" },
          ...(category ? [{ label: "Katalog", href: "/katalog" }, { label: category.name }] : [{ label: "Katalog" }]),
        ]}
      />
      <div className="wadah grid items-start gap-6 pt-7 lg:grid-cols-[272px_1fr] lg:gap-8">
        <FilterPanel filter={filter} categories={categories} options={options} chips={chips} priceError={priceError} />
        <section aria-labelledby="judul-katalog" className="min-w-0">
          <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-3">
            <div className="flex min-w-0 flex-wrap items-baseline gap-x-3">
              <h1 id="judul-katalog" className="text-2xl leading-tight font-medium break-words md:text-[1.75rem]">{title}</h1>
              <p className="text-abu" role="status">
                {result ? `${result.total} produk` : "Filter belum diterapkan."}
                {result && result.soldOutTotal > 0 &&
                  `, ${result.soldOutTotal} di antaranya stok habis${result.pageCount > 1 ? " (ada di halaman terakhir)" : ""}`}
              </p>
            </div>
            <SortMenu filter={filter} />
          </div>
          {chips.length > 0 && <ActiveFilters chips={chips} className="mt-4 lg:hidden" />}
          <div className="mt-5">
            {priceError ? (
              <EmptyState title={priceError}>
                <p>Perbaiki rentang harganya, lalu terapkan lagi.</p>
              </EmptyState>
            ) : result && result.total > 0 ? (
              <>
                <ProductLists products={result.products} />
                <Pagination label="Halaman katalog" page={result.page} pageCount={result.pageCount} href={(hal) => catalogHref({ ...filter, hal })} />
              </>
            ) : (
              <EmptyState title="Tidak ada produk yang cocok.">
                <p>Coba kurangi filter atau pakai kata lain.</p>
                <Link href="/katalog" className={button.primary}>Reset filter</Link>
              </EmptyState>
            )}
          </div>
        </section>
      </div>
    </>
  );
}

function activeFilters(filter: CatalogFilter, options: FilterOptions, category?: Category): Chip[] {
  const base = { ...filter, hal: 1 };
  const chips: Chip[] = [];
  if (filter.q) chips.push({ label: `"${filter.q}"`, href: catalogHref({ ...base, q: "" }) });
  if (category) chips.push({ label: category.name, href: catalogHref({ ...base, kategori: null }) });
  const lists = [
    { name: "jenis", label: (value: string) => value },
    { name: "ukuran", label: (value: string) => `Ukuran ${value}` },
    { name: "warna", label: (value: string) => `Warna ${value}` },
    { name: "motif", label: (value: string) => `Motif ${value}` },
    { name: "toko", label: (value: string) => options.stores.find((store) => store.slug === value)?.name ?? value },
    { name: "lokasi", label: (value: string) => value },
  ] as const;
  for (const { name, label } of lists) {
    const values: string[] = filter[name];
    for (const value of values) {
      chips.push({ label: label(value), href: catalogHref({ ...base, [name]: values.filter((item) => item !== value) }) });
    }
  }
  if (filter.min !== null) chips.push({ label: `Mulai ${formatRupiah(filter.min)}`, href: catalogHref({ ...base, min: null }) });
  if (filter.max !== null) chips.push({ label: `Sampai ${formatRupiah(filter.max)}`, href: catalogHref({ ...base, max: null }) });
  if (filter.rating) chips.push({ label: `Rating ${filter.rating} ke atas`, href: catalogHref({ ...base, rating: null }) });
  return chips;
}
