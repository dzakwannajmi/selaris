import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { ChevronLeftIcon } from "@/components/icons";
import { Notice } from "@/components/ui/notice";
import { OrderBadge, OrderDetails, ProofPicture } from "@/features/pesanan/order-parts";
import { OrderSteps } from "@/features/pesanan/order-steps";
import { getProofUrl, getStoreOrder } from "@/features/pesanan/queries";
import { SellerActions } from "@/features/pesanan/seller-actions";
import { requireStore } from "@/features/toko/my-store";
import { formatDateTime } from "@/lib/format";

export const metadata: Metadata = { title: "Detail pesanan" };

export default function StoreOrderPage({ params }: PageProps<"/mitra/pesanan/[kode]">) {
  return (
    <Suspense fallback={<p role="status" className="py-16 text-center text-abu">Memuat pesanan...</p>}>
      <StoreOrder params={params} />
    </Suspense>
  );
}

async function StoreOrder({ params }: Pick<PageProps<"/mitra/pesanan/[kode]">, "params">) {
  const { kode } = await params;
  const { store } = await requireStore(`/mitra/pesanan/${kode}`);
  const order = await getStoreOrder(store.id, kode);
  if (!order) notFound();
  const proofUrl = await getProofUrl(order.proofPath);

  return (
    <div className="grid gap-6">
      <div>
        <Link href="/mitra/pesanan" className="inline-flex min-h-11 items-center gap-1 text-abu hover:text-tinta"><ChevronLeftIcon /> Semua pesanan</Link>
        <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
          <h1 className="text-2xl font-medium md:text-[1.75rem]">Pesanan {order.recipient.name}</h1>
          <OrderBadge status={order.status} />
        </div>
        <p className="mt-1 text-abu">{order.code}, dibuat {formatDateTime(order.createdAt)}</p>
      </div>
      <OrderSteps status={order.status} />
      {order.status === "dibatalkan" && <Notice tone="bad"><p>Pesanan ini dibatalkan. {order.reason}</p></Notice>}
      {order.status === "menunggu_pembayaran" && (
        <Notice tone="wait"><p>{order.reason ? `Bukti sebelumnya ditolak: ${order.reason} Menunggu bukti baru dari pembeli.` : "Pembeli belum membayar."}</p></Notice>
      )}
      {order.proofPath && (
        <section aria-labelledby="bukti">
          <h2 id="bukti" className="mb-3 text-lg font-medium">Bukti pembayaran</h2>
          <ProofPicture url={proofUrl} />
        </section>
      )}
      <div className="flex flex-wrap gap-3"><SellerActions order={order} /></div>
      <OrderDetails order={order} />
    </div>
  );
}
