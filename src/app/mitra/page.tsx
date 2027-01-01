import { io } from "next/cache";
import Link from "next/link";
import { Suspense } from "react";
import { button } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { PageTitle } from "@/components/ui/page-title";
import { TabLinks } from "@/components/ui/tab-links";
import { OrderCard } from "@/features/pesanan/order-parts";
import { getStoreOrders } from "@/features/pesanan/queries";
import { ORDER_STATUS, ORDER_STATUSES } from "@/features/pesanan/status";
import { requireStore, SuspendedNotice } from "@/features/toko/my-store";
import { getSales, PERIODS, toPeriod } from "@/features/toko/sales";
import { formatRupiah } from "@/lib/format";

export default function MitraPage({ searchParams }: PageProps<"/mitra">) {
  return (
    <Suspense fallback={<p role="status" className="py-16 text-center text-abu">Memuat ringkasan...</p>}>
      <Overview searchParams={searchParams} />
    </Suspense>
  );
}

async function Overview({ searchParams }: Pick<PageProps<"/mitra">, "searchParams">) {
  const { store } = await requireStore("/mitra");
  const period = toPeriod((await searchParams).periode);
  await io();
  const [toCheck, toSend, sales] = await Promise.all([
    getStoreOrders(store.id, "menunggu_konfirmasi"),
    getStoreOrders(store.id, "diproses"),
    getSales(store.id, Number(period), new Date()),
  ]);
  const waiting = [...toCheck, ...toSend];

  return (
    <div className="grid gap-8">
      <PageTitle title={store.name}>
        {store.status === "aktif" && <Link href={`/toko/${store.slug}`} className={button.secondary}>Lihat halaman toko</Link>}
      </PageTitle>
      <SuspendedNotice store={store} />

      <section aria-labelledby="perlu">
        <h2 id="perlu" className="text-lg font-medium">Perlu ditangani{waiting.length > 0 && ` (${waiting.length})`}</h2>
        <div className="mt-3">
          {waiting.length === 0 ? (
            <EmptyState title="Tidak ada pesanan yang menunggu Anda.">
              <p>Pesanan muncul di sini setelah pembeli mengirim bukti pembayaran.</p>
            </EmptyState>
          ) : (
            <ul className="grid gap-4">
              {waiting.map((order) => <OrderCard key={order.id} order={order} href={`/mitra/pesanan/${order.code}`} who={order.recipient.name} />)}
            </ul>
          )}
        </div>
      </section>

      <section aria-labelledby="penjualan">
        <h2 id="penjualan" className="text-lg font-medium">Penjualan</h2>
        <div className="mt-2">
          <TabLinks label="Periode penjualan" tabs={PERIODS.map(({ id, label }) => ({ href: `/mitra?periode=${id}`, label, active: id === period }))} />
        </div>
        <p className="mt-4 text-abu">Total pesanan selesai, tanpa ongkir</p>
        <p className="text-2xl font-semibold">{formatRupiah(sales.finishedTotal)}</p>
        <dl className="mt-4 divide-y divide-garis-halus border-y border-garis-halus">
          {ORDER_STATUSES.map((status) => (
            <div key={status} className="flex justify-between gap-4 py-2.5">
              <dt>{ORDER_STATUS[status].label}</dt>
              <dd className="font-medium tabular-nums">{sales.counts[status] ?? 0} pesanan</dd>
            </div>
          ))}
        </dl>
      </section>
    </div>
  );
}
