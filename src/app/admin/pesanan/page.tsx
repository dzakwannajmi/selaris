import type { Metadata } from "next";
import { Suspense } from "react";
import { EmptyState } from "@/components/ui/empty-state";
import { PageTitle } from "@/components/ui/page-title";
import { TabLinks } from "@/components/ui/tab-links";
import { requireRole } from "@/features/akun/session";
import { OrderCard } from "@/features/pesanan/order-parts";
import { getAllOrders } from "@/features/pesanan/queries";
import { ORDER_STATUS, ORDER_STATUSES, toOrderStatus } from "@/features/pesanan/status";

export const metadata: Metadata = { title: "Pesanan" };

export default function AdminOrdersPage({ searchParams }: PageProps<"/admin/pesanan">) {
  return (
    <div className="grid gap-5">
      <PageTitle title="Semua pesanan" />
      <Suspense fallback={<p role="status" className="py-16 text-center text-abu">Memuat pesanan...</p>}>
        <Orders searchParams={searchParams} />
      </Suspense>
    </div>
  );
}

async function Orders({ searchParams }: Pick<PageProps<"/admin/pesanan">, "searchParams">) {
  await requireRole("admin", "/admin/pesanan");
  const status = toOrderStatus((await searchParams).status);
  const orders = await getAllOrders(status);
  return (
    <>
      <TabLinks
        label="Status pesanan"
        tabs={[
          { href: "/admin/pesanan", label: "Semua", active: status === null },
          ...ORDER_STATUSES.map((item) => ({ href: `/admin/pesanan?status=${item}`, label: ORDER_STATUS[item].label, active: item === status })),
        ]}
      />
      {orders.length === 0 ? (
        <EmptyState title={status ? "Tidak ada pesanan dengan status ini." : "Belum ada pesanan."} />
      ) : (
        <ul className="grid gap-4">
          {orders.map((order) => <OrderCard key={order.id} order={order} href={`/admin/pesanan/${order.code}`} who={`${order.storeName}, pembeli ${order.recipient.name}`} />)}
        </ul>
      )}
      {orders.length === 100 && <p className="text-abu">Menampilkan 100 pesanan terbaru.</p>}
    </>
  );
}
