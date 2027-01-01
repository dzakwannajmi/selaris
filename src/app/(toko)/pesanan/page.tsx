import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { button } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { Notice } from "@/components/ui/notice";
import { TabLinks } from "@/components/ui/tab-links";
import { requireUser } from "@/features/akun/session";
import { OrderCard } from "@/features/pesanan/order-parts";
import { getBuyerOrders } from "@/features/pesanan/queries";
import { ORDER_STATUS, ORDER_STATUSES, toOrderStatus } from "@/features/pesanan/status";

export const metadata: Metadata = { title: "Pesanan saya" };

export default function OrdersPage({ searchParams }: PageProps<"/pesanan">) {
  return (
    <div className="wadah max-w-4xl! pt-7">
      <h1 className="text-2xl font-medium md:text-[1.75rem]">Pesanan saya</h1>
      <Suspense fallback={<p role="status" className="py-16 text-center text-abu">Memuat pesanan...</p>}>
        <Orders searchParams={searchParams} />
      </Suspense>
    </div>
  );
}

async function Orders({ searchParams }: Pick<PageProps<"/pesanan">, "searchParams">) {
  const user = await requireUser("/pesanan");
  const { status: asked, baru } = await searchParams;
  const status = toOrderStatus(asked);
  const orders = await getBuyerOrders(user.id, status);
  const fresh = Number(baru);

  return (
    <div className="mt-4 grid gap-5">
      {fresh > 1 && fresh < 100 && (
        <Notice tone="good"><p role="status">{fresh} pesanan dibuat, satu untuk tiap toko. Bayar masing-masing pesanan.</p></Notice>
      )}
      <TabLinks
        label="Status pesanan"
        tabs={[
          { href: "/pesanan", label: "Semua", active: status === null },
          ...ORDER_STATUSES.map((item) => ({ href: `/pesanan?status=${item}`, label: ORDER_STATUS[item].label, active: item === status })),
        ]}
      />
      {orders.length === 0 ? (
        <EmptyState title={status ? "Tidak ada pesanan dengan status ini." : "Belum ada pesanan."}>
          <Link href="/katalog" className={button.primary}>Lihat katalog</Link>
        </EmptyState>
      ) : (
        <ul className="grid gap-4">
          {orders.map((order) => <OrderCard key={order.id} order={order} href={`/pesanan/${order.code}`} who={order.storeName} />)}
        </ul>
      )}
    </div>
  );
}
