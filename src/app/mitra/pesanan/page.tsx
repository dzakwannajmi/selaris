import type { Metadata } from "next";
import { Suspense } from "react";
import { EmptyState } from "@/components/ui/empty-state";
import { PageTitle } from "@/components/ui/page-title";
import { TabLinks } from "@/components/ui/tab-links";
import { OrderCard } from "@/features/pesanan/order-parts";
import { getStoreOrders } from "@/features/pesanan/queries";
import { ORDER_STATUS, ORDER_STATUSES, toOrderStatus } from "@/features/pesanan/status";
import { requireStore } from "@/features/toko/my-store";

export const metadata: Metadata = { title: "Pesanan" };

export default function StoreOrdersPage({ searchParams }: PageProps<"/mitra/pesanan">) {
  return (
    <div className="grid gap-5">
      <PageTitle title="Pesanan masuk" />
      <Suspense fallback={<p role="status" className="py-16 text-center text-abu">Memuat pesanan...</p>}>
        <StoreOrders searchParams={searchParams} />
      </Suspense>
    </div>
  );
}

async function StoreOrders({ searchParams }: Pick<PageProps<"/mitra/pesanan">, "searchParams">) {
  const { store } = await requireStore("/mitra/pesanan");
  const status = toOrderStatus((await searchParams).status);
  const orders = await getStoreOrders(store.id, status);
  return (
    <>
      <TabLinks
        label="Status pesanan"
        tabs={[
          { href: "/mitra/pesanan", label: "Semua", active: status === null },
          ...ORDER_STATUSES.map((item) => ({ href: `/mitra/pesanan?status=${item}`, label: ORDER_STATUS[item].label, active: item === status })),
        ]}
      />
      {orders.length === 0 ? (
        <EmptyState title={status ? "Tidak ada pesanan dengan status ini." : "Belum ada pesanan masuk."} />
      ) : (
        <ul className="grid gap-4">
          {orders.map((order) => <OrderCard key={order.id} order={order} href={`/mitra/pesanan/${order.code}`} who={order.recipient.name} />)}
        </ul>
      )}
    </>
  );
}
