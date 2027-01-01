import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { requireRole } from "@/features/akun/session";
import { OrderBadge, OrderDetails } from "@/features/pesanan/order-parts";
import { getAnyOrder } from "@/features/pesanan/queries";
import { formatDateTime } from "@/lib/format";

export const metadata: Metadata = { title: "Detail pesanan" };

export default function AdminOrderPage({ params }: PageProps<"/admin/pesanan/[kode]">) {
  return (
    <Suspense fallback={<p role="status" className="py-16 text-center text-abu">Memuat pesanan...</p>}>
      <OrderContent params={params} />
    </Suspense>
  );
}

/** Read only: the admin watches orders but does not change them. */
async function OrderContent({ params }: Pick<PageProps<"/admin/pesanan/[kode]">, "params">) {
  const { kode } = await params;
  await requireRole("admin", `/admin/pesanan/${kode}`);
  const order = await getAnyOrder(kode);
  if (!order) notFound();
  return (
    <div className="grid gap-5">
      <Link href="/admin/pesanan" className="inline-flex min-h-11 w-fit items-center underline underline-offset-4">Semua pesanan</Link>
      <div>
        <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
          <h1 className="text-2xl font-medium md:text-[1.75rem]">{order.code}</h1>
          <OrderBadge status={order.status} />
        </div>
        <p className="mt-1 text-abu">{order.storeName}, dibuat {formatDateTime(order.createdAt)}</p>
        {order.reason && <p className="mt-1">Alasan: {order.reason}</p>}
      </div>
      <OrderDetails order={order} />
    </div>
  );
}
