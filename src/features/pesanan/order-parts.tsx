import Link from "next/link";
import { ProductThumb } from "@/components/product-thumb";
import { Badge } from "@/components/ui/badge";
import { formatDateTime, formatRupiah } from "@/lib/format";
import { findChannel } from "./payment";
import type { Order } from "./queries";
import { ORDER_STATUS, type OrderStatus } from "./status";

export function OrderBadge({ status }: { status: OrderStatus }) {
  const { label, tone } = ORDER_STATUS[status];
  return <Badge tone={tone}>{label}</Badge>;
}

/** One order in a list. `who` is the store for a buyer and the recipient for a seller. */
export function OrderCard({ order, href, who }: { order: Order; href: string; who: string }) {
  const first = order.items[0];
  const others = order.items.length - 1;
  return (
    <li className="rounded-kartu border border-garis-halus">
      <Link href={href} className="grid gap-3 rounded-kartu p-4 hover:bg-kartu md:p-5">
        <span className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1.5">
          <span className="font-medium">{who}</span>
          <OrderBadge status={order.status} />
        </span>
        <span className="flex items-center gap-4">
          {first && <ProductThumb name={first.name} category={first.category} photo={first.photo} className="size-16" />}
          <span className="min-w-0 flex-1">
            <span className="block">{first?.name}{first?.size && `, ${first.size}`} x {first?.quantity}</span>
            {others > 0 && <span className="block text-abu">dan {others} barang lain</span>}
          </span>
        </span>
        <span className="flex flex-wrap items-baseline justify-between gap-x-4">
          <span className="text-sm text-abu">{order.code}, {formatDateTime(order.createdAt)}</span>
          <span className="font-semibold">{formatRupiah(order.total)}</span>
        </span>
      </Link>
    </li>
  );
}

/** Items, address, and payment of one order. The same for the buyer and the seller. */
export function OrderDetails({ order, linkItems = false, itemExtra }: {
  order: Order;
  linkItems?: boolean;
  /** Shown under each item, such as the buyer's review. */
  itemExtra?: (item: Order["items"][number]) => React.ReactNode;
}) {
  return (
    <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_22rem] lg:gap-8">
      <section aria-labelledby="barang" className="rounded-kartu border border-garis-halus px-4 md:px-6">
        <h2 id="barang" className="border-b border-garis-halus py-3 text-lg font-medium">Barang</h2>
        <ul className="divide-y divide-garis-halus">
          {order.items.map((item) => (
            <li key={item.id} className="flex gap-4 py-4">
              <ProductThumb name={item.name} category={item.category} photo={item.photo} className="size-16" />
              <div className="min-w-0 flex-1">
                <div className="sm:flex sm:justify-between sm:gap-4">
                  <div>
                    {linkItems ? <Link href={`/produk/${item.productId}`} className="inline-flex min-h-11 items-center font-medium hover:text-ulin-terang">{item.name}</Link> : <p className="font-medium">{item.name}</p>}
                    <p className="text-abu">{item.size && `Ukuran ${item.size}, `}{formatRupiah(item.price)} x {item.quantity}</p>
                  </div>
                  <p className="shrink-0">{formatRupiah(item.subtotal)}</p>
                </div>
                {itemExtra?.(item)}
              </div>
            </li>
          ))}
        </ul>
        <dl className="grid gap-1.5 border-t border-garis-halus py-4">
          <div className="flex justify-between gap-4 text-abu"><dt>Ongkir</dt><dd>{formatRupiah(order.shippingFee)}</dd></div>
          <div className="flex justify-between gap-4 text-lg font-semibold"><dt>Total</dt><dd>{formatRupiah(order.total)}</dd></div>
        </dl>
      </section>
      <section aria-labelledby="kirim" className="rounded-kartu bg-kartu p-5">
        <h2 id="kirim" className="text-lg font-medium">Pengiriman</h2>
        <dl className="mt-3 grid gap-3">
          <div><dt className="text-abu">Penerima</dt><dd>{order.recipient.name}<br />{order.recipient.phone}</dd></div>
          <div><dt className="text-abu">Alamat</dt><dd className="whitespace-pre-line">{order.recipient.address}</dd></div>
          {order.notes && <div><dt className="text-abu">Catatan pembeli</dt><dd className="whitespace-pre-line">{order.notes}</dd></div>}
          {order.tracking && <div><dt className="text-abu">Nomor resi</dt><dd className="font-medium">{order.tracking}</dd></div>}
          <div><dt className="text-abu">Cara membayar</dt><dd>{findChannel(order.channel).name}, simulasi</dd></div>
        </dl>
      </section>
    </div>
  );
}

/** The picture sits in a private bucket, so it gets a link that only works for a few minutes. */
export function ProofPicture({ url }: { url: string | null }) {
  if (!url) return <p className="text-abu">Bukti tidak bisa dimuat. Muat ulang halaman.</p>;
  return (
    <a href={url} target="_blank" rel="noreferrer" className="block w-fit">
      {/* eslint-disable-next-line @next/next/no-img-element -- the image optimiser must not cache a private picture */}
      <img src={url} alt="Bukti pembayaran dari pembeli" className="max-h-96 rounded-kontrol border border-garis-halus" />
      <span className="inline-flex min-h-11 items-center underline underline-offset-4">Buka ukuran penuh</span>
    </a>
  );
}
