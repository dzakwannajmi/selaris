import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { AddIcon } from "@/components/icons";
import { ProductThumb } from "@/components/product-thumb";
import { Badge } from "@/components/ui/badge";
import { button } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { Notice } from "@/components/ui/notice";
import { PageTitle } from "@/components/ui/page-title";
import { ProductActions } from "@/features/produk/product-actions";
import { getStoreProducts, type StoreProduct } from "@/features/produk/queries";
import { requireStore, SuspendedNotice } from "@/features/toko/my-store";
import { formatRupiah } from "@/lib/format";

export const metadata: Metadata = { title: "Produk" };

export default function StoreProductsPage({ searchParams }: PageProps<"/mitra/produk">) {
  return (
    <Suspense fallback={<p role="status" className="py-16 text-center text-abu">Memuat produk...</p>}>
      <StoreProducts searchParams={searchParams} />
    </Suspense>
  );
}

const columns = "md:grid-cols-[minmax(0,1fr)_7.5rem_8rem_7rem] md:items-center md:gap-x-5 lg:grid-cols-[minmax(0,1fr)_7rem_7.5rem_7rem_15.5rem]";

async function StoreProducts({ searchParams }: Pick<PageProps<"/mitra/produk">, "searchParams">) {
  const { store } = await requireStore("/mitra/produk");
  const [{ ditambah, diubah }, products] = await Promise.all([searchParams, getStoreProducts(store.id)]);
  const active = store.status === "aktif";
  const add = <Link href="/mitra/produk/baru" className={button.primary}><AddIcon /> Tambah produk</Link>;

  return (
    <div className="grid gap-5">
      <PageTitle title={`Produk${products.length > 0 ? ` (${products.length})` : ""}`}>{active && products.length > 0 && add}</PageTitle>
      <SuspendedNotice store={store} />
      {(ditambah || diubah) && (
        <Notice tone="good"><p role="status">{ditambah ? "Produk sudah tampil di katalog." : "Perubahan produk tersimpan."}</p></Notice>
      )}
      {products.length === 0 ? (
        <EmptyState title="Belum ada produk."><p>Mulai dengan satu foto.</p>{active && add}</EmptyState>
      ) : (
        <div>
          <div aria-hidden="true" className={`hidden gap-x-5 border-b border-garis px-1 pb-2 text-abu md:grid ${columns}`}>
            <span>Barang</span><span>Harga</span><span>Stok</span><span>Status</span><span className="hidden lg:block">Tindakan</span>
          </div>
          <ul className="grid gap-4 md:gap-0 md:divide-y md:divide-garis-halus">
            {products.map((product) => <ProductRow key={product.id} product={product} canEdit={active} />)}
          </ul>
        </div>
      )}
    </div>
  );
}

function ProductRow({ product, canEdit }: { product: StoreProduct; canEdit: boolean }) {
  const { id, name, price, stock, sizes, isActive, blockedReason } = product;
  return (
    <li className={`grid gap-x-4 gap-y-1.5 rounded-kartu border border-garis-halus p-4 md:rounded-none md:border-0 md:px-1 ${columns}`}>
      <div className="flex min-w-0 items-center gap-4">
        <ProductThumb name={name} category={product.category} photo={product.photos.at(0)?.url ?? null} className="size-16" />
        <span className="min-w-0 font-medium break-words">{name}</span>
      </div>
      {/* One line on phones, three columns of the row from 768 px. */}
      <div className="flex flex-wrap items-center gap-x-5 gap-y-1 md:contents">
        <p><span className="sr-only">Harga </span>{formatRupiah(price)}</p>
        <p>
          <span className="text-abu md:sr-only">Stok </span>{stock === 0 ? <span className="text-bahaya">Habis</span> : stock}
          {sizes.length > 0 && stock > 0 && <span className="text-sm text-abu"> ({sizes.map((size) => `${size.label} ${size.stock}`).join(", ")})</span>}
        </p>
        <p>
          {blockedReason ? <Badge tone="bad">Diblokir admin</Badge> : isActive ? <Badge tone="good">Tampil</Badge> : <Badge tone="wait">Nonaktif</Badge>}
        </p>
      </div>
      <div className="md:col-span-4 md:pl-20 lg:col-span-1 lg:pl-0">
        {blockedReason && <p className="text-bahaya">Alasan diblokir: {blockedReason}</p>}
        {canEdit && <ProductActions id={id} name={name} isActive={isActive} />}
      </div>
    </li>
  );
}
