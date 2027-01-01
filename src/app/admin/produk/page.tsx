import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { ProductThumb } from "@/components/product-thumb";
import { ActionDialog } from "@/components/ui/action-dialog";
import { Badge } from "@/components/ui/badge";
import { button } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { PageTitle } from "@/components/ui/page-title";
import { Pagination } from "@/components/ui/pagination";
import { TabLinks } from "@/components/ui/tab-links";
import { moderateProduct } from "@/features/admin/actions";
import { getProductsForAdmin, type AdminProduct } from "@/features/admin/queries";
import { listSchema } from "@/features/admin/schema";
import { listHref, SearchForm } from "@/features/admin/search-form";
import { requireRole } from "@/features/akun/session";
import { formatRupiah } from "@/lib/format";

export const metadata: Metadata = { title: "Produk" };

const PATH = "/admin/produk";
const reasonField = { name: "reason", label: "Alasan", hint: "Penjual akan membacanya.", long: true, maxLength: 300 };

export default function AdminProductsPage({ searchParams }: PageProps<"/admin/produk">) {
  return (
    <div className="grid gap-5">
      <PageTitle title="Moderasi produk" />
      <Suspense fallback={<p role="status" className="py-16 text-center text-abu">Memuat produk...</p>}>
        <Products searchParams={searchParams} />
      </Suspense>
    </div>
  );
}

async function Products({ searchParams }: Pick<PageProps<"/admin/produk">, "searchParams">) {
  await requireRole("admin", PATH);
  const { q, status, hal } = listSchema.parse(await searchParams);
  const blocked = status === "diblokir";
  const tab = blocked ? status : "";
  const { items, total, page, pageCount } = await getProductsForAdmin({ q, blocked, page: hal });

  return (
    <>
      <TabLinks
        label="Produk yang ditampilkan"
        tabs={[
          { href: listHref(PATH, { q }), label: "Semua", active: !blocked },
          { href: listHref(PATH, { q, status: "diblokir" }), label: "Diblokir", active: blocked },
        ]}
      />
      <SearchForm action={PATH} label="Cari nama produk" q={q} status={tab} />
      <p role="status" className="text-abu">{total} produk</p>
      {items.length === 0 ? (
        <EmptyState title={q ? "Tidak ada produk dengan nama itu." : blocked ? "Tidak ada produk yang diblokir." : "Belum ada produk."} />
      ) : (
        <ul className="divide-y divide-garis-halus border-y border-garis-halus">
          {items.map((product) => <ProductRow key={product.id} product={product} />)}
        </ul>
      )}
      <Pagination label="Halaman produk" page={page} pageCount={pageCount} href={(number) => listHref(PATH, { q, status: tab, hal: number })} />
    </>
  );
}

function ProductRow({ product }: { product: AdminProduct }) {
  const { id, name, price, stock, category, photo, storeName, storeActive, isActive, blockedReason } = product;
  const visible = storeActive && isActive && !blockedReason;
  return (
    <li className="flex flex-wrap items-center gap-x-4 gap-y-3 py-4">
      <ProductThumb name={name} category={category} photo={photo} className="size-16" />
      <div className="min-w-0 flex-1 basis-52">
        <p className="font-medium break-words">{name}</p>
        <p className="text-abu">{storeName}, {formatRupiah(price)}, stok {stock}</p>
        <p className="mt-1 flex flex-wrap gap-2">
          {blockedReason && <Badge tone="bad">Diblokir</Badge>}
          {!isActive && <Badge tone="wait">Dinonaktifkan penjual</Badge>}
          {!storeActive && <Badge tone="wait">Toko tidak aktif</Badge>}
          {visible && <Badge tone="good">Tampil</Badge>}
        </p>
        {blockedReason && <p className="mt-1 text-bahaya">Alasan: {blockedReason}</p>}
      </div>
      <div className="flex flex-wrap items-center gap-3">
        {visible && <Link href={`/produk/${id}`} className={button.secondary}>Lihat<span className="sr-only"> {name}</span></Link>}
        {blockedReason ? (
          <ActionDialog label="Buka blokir" busy="Membuka..." title={`Buka blokir ${name}?`} action={moderateProduct} hidden={{ id, decision: "buka" }}>
            <p>Produk bisa tampil lagi di katalog, selama penjual dan tokonya aktif.</p>
          </ActionDialog>
        ) : (
          <ActionDialog label="Blokir" busy="Memblokir..." title={`Blokir ${name}?`} action={moderateProduct} hidden={{ id, decision: "blokir" }} field={reasonField} danger>
            <p>Produk hilang dari katalog sampai blokirnya dibuka.</p>
          </ActionDialog>
        )}
      </div>
    </li>
  );
}
