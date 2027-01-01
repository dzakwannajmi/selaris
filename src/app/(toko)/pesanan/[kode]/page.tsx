import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { ActionDialog } from "@/components/ui/action-dialog";
import { Breadcrumb } from "@/components/ui/breadcrumb";
import { button } from "@/components/ui/button";
import { Notice } from "@/components/ui/notice";
import { requireUser } from "@/features/akun/session";
import { cancelMyOrder, receiveOrder } from "@/features/pesanan/actions";
import { OrderBadge, OrderDetails } from "@/features/pesanan/order-parts";
import { OrderSteps } from "@/features/pesanan/order-steps";
import { PaymentPanel } from "@/features/pesanan/payment-panel";
import { getBuyerOrder } from "@/features/pesanan/queries";
import { ReviewForm } from "@/features/ulasan/review-form";
import { Stars } from "@/features/ulasan/stars";
import { formatDateTime } from "@/lib/format";

export const metadata: Metadata = { title: "Detail pesanan" };

export default function OrderPage({ params }: PageProps<"/pesanan/[kode]">) {
  return (
    <Suspense fallback={<p role="status" className="py-16 text-center text-abu">Memuat pesanan...</p>}>
      <OrderContent params={params} />
    </Suspense>
  );
}

async function OrderContent({ params }: Pick<PageProps<"/pesanan/[kode]">, "params">) {
  const { kode } = await params;
  const user = await requireUser(`/pesanan/${kode}`);
  const order = await getBuyerOrder(user.id, kode);
  if (!order) notFound();

  return (
    <>
      <Breadcrumb items={[{ label: "Pesanan saya", href: "/pesanan" }, { label: order.code }]} />
      <div className="wadah grid gap-6 pt-7">
        <div>
          <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
            <h1 className="text-2xl font-medium md:text-[1.75rem]">Pesanan dari {order.storeName}</h1>
            <OrderBadge status={order.status} />
          </div>
          <p className="mt-1 text-abu">{order.code}, dibuat {formatDateTime(order.createdAt)}</p>
        </div>

        <OrderSteps status={order.status} />

        {order.status === "menunggu_pembayaran" && <PaymentPanel order={order} />}
        {order.status === "menunggu_konfirmasi" && (
          <Notice tone="wait"><p>Bukti pembayaran sudah terkirim. {order.storeName} akan memeriksanya, lalu menyiapkan barang Anda.</p></Notice>
        )}
        {order.status === "diproses" && <Notice><p>Pembayaran diterima. {order.storeName} sedang menyiapkan barang Anda.</p></Notice>}
        {order.status === "dikirim" && (
          <Notice>
            <p>Barang sedang dikirim dengan nomor resi <strong>{order.tracking}</strong>. Tekan tombol ini setelah barang sampai.</p>
            <div className="mt-4">
              <ActionDialog label="Barang sudah diterima" busy="Menyimpan..." title="Barang sudah diterima?" action={receiveOrder} hidden={{ id: order.id }} className={button.primary}>
                <p>Pesanan akan ditandai selesai. Pastikan barangnya lengkap dan sesuai.</p>
              </ActionDialog>
            </div>
          </Notice>
        )}
        {order.status === "dibatalkan" && <Notice tone="bad"><p>Pesanan ini dibatalkan. {order.reason}</p></Notice>}

        <OrderDetails
          order={order}
          linkItems
          itemExtra={order.status !== "selesai" ? undefined : (item) => (
            <div className="mt-2">
              {item.review ? (
                <>
                  <p className="flex flex-wrap items-center gap-x-3"><span className="text-abu">Ulasan Anda</span> <Stars rating={item.review.rating} /></p>
                  {item.review.comment && <p className="mt-1 break-words whitespace-pre-line">{item.review.comment}</p>}
                </>
              ) : (
                <ReviewForm itemId={item.id} name={item.name} />
              )}
            </div>
          )}
        />

        {order.status === "menunggu_pembayaran" && (
          <div>
            <ActionDialog label="Batalkan pesanan" busy="Membatalkan..." title="Batalkan pesanan ini?" action={cancelMyOrder} hidden={{ id: order.id }} danger>
              <p>Barangnya kembali ke stok toko. Pesanan yang batal tidak bisa dibuka lagi.</p>
            </ActionDialog>
          </div>
        )}
      </div>
    </>
  );
}
