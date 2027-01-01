import type { Metadata } from "next";
import { Suspense } from "react";
import { EmptyState } from "@/components/ui/empty-state";
import { PageTitle } from "@/components/ui/page-title";
import { TabLinks } from "@/components/ui/tab-links";
import { getStoresForAdmin } from "@/features/admin/queries";
import { StoreCard } from "@/features/admin/store-card";
import { requireRole } from "@/features/akun/session";
import { STORE_STATUS, STORE_STATUSES, toStoreStatus } from "@/features/toko/status";

export const metadata: Metadata = { title: "Semua toko" };

export default function AdminStoresPage({ searchParams }: PageProps<"/admin/toko">) {
  return (
    <div className="grid gap-5">
      <PageTitle title="Semua toko" />
      <Suspense fallback={<p role="status" className="py-16 text-center text-abu">Memuat toko...</p>}>
        <Stores searchParams={searchParams} />
      </Suspense>
    </div>
  );
}

async function Stores({ searchParams }: Pick<PageProps<"/admin/toko">, "searchParams">) {
  await requireRole("admin", "/admin/toko");
  const status = toStoreStatus((await searchParams).status);
  const stores = await getStoresForAdmin(status);
  return (
    <>
      <TabLinks
        label="Status toko"
        tabs={[
          { href: "/admin/toko", label: "Semua", active: status === null },
          ...STORE_STATUSES.map((item) => ({ href: `/admin/toko?status=${item}`, label: STORE_STATUS[item].label, active: item === status })),
        ]}
      />
      {stores.length === 0 ? (
        <EmptyState title="Tidak ada toko dengan status ini." />
      ) : (
        <ul className="grid gap-4">{stores.map((store) => <StoreCard key={store.id} store={store} />)}</ul>
      )}
    </>
  );
}
