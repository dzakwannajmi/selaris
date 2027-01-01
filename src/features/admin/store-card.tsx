import Link from "next/link";
import { ActionDialog } from "@/components/ui/action-dialog";
import { Badge } from "@/components/ui/badge";
import { button } from "@/components/ui/button";
import { STORE_STATUS } from "@/features/toko/status";
import { formatDateTime } from "@/lib/format";
import { moderateStore } from "./actions";
import type { ModeratedStore } from "./queries";

const reasonField = { name: "reason", label: "Alasan", hint: "Pemilik toko akan membacanya.", long: true, maxLength: 300 };

export function StoreCard({ store }: { store: ModeratedStore }) {
  const { label, tone } = STORE_STATUS[store.status];
  const decide = (decision: string) => ({ action: moderateStore, hidden: { id: store.id, decision } });
  const facts = [
    ["Pemilik", store.owner],
    ["Kota", store.city],
    ["Telepon", store.phone],
    ["Alamat", store.address || "Tidak diisi"],
    ["Pesan pembayaran", store.paymentInfo || "Tidak diisi"],
    ["Produk", String(store.productCount)],
  ];

  return (
    <li className="rounded-kartu border border-garis-halus p-4 md:p-6">
      <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2">
        <h2 className="text-lg font-medium">{store.name}</h2>
        <Badge tone={tone}>{label}</Badge>
      </div>
      <p className="text-abu">Diajukan {formatDateTime(store.createdAt)}</p>
      {store.description && <p className="mt-3 max-w-prose whitespace-pre-line">{store.description}</p>}
      {store.reason && <p className="mt-3 text-bahaya">Alasan: {store.reason}</p>}
      <dl className="mt-4 grid gap-x-6 gap-y-3 sm:grid-cols-2 xl:grid-cols-3">
        {facts.map(([term, value]) => <div key={term}><dt className="text-abu">{term}</dt><dd className="break-words">{value}</dd></div>)}
      </dl>
      <div className="mt-5 flex flex-wrap items-center gap-3">
        {store.status === "menunggu_verifikasi" && (
          <>
            <ActionDialog {...decide("aktif")} label="Setujui toko" busy="Menyetujui..." title={`Setujui ${store.name}?`} className={button.primary}>
              <p>Toko tampil di katalog dan pemiliknya bisa menambah produk.</p>
            </ActionDialog>
            <ActionDialog {...decide("ditolak")} label="Tolak toko" busy="Menolak..." title={`Tolak ${store.name}?`} field={reasonField} danger>
              <p>Pemilik bisa memperbaiki isian, lalu mengajukan lagi.</p>
            </ActionDialog>
          </>
        )}
        {store.status === "aktif" && (
          <>
            <Link href={`/toko/${store.slug}`} className={button.secondary}>Lihat halaman toko</Link>
            <ActionDialog {...decide("ditangguhkan")} label="Tangguhkan toko" busy="Menangguhkan..." title={`Tangguhkan ${store.name}?`} field={reasonField} danger>
              <p>Toko dan semua produknya hilang dari katalog sampai diaktifkan lagi.</p>
            </ActionDialog>
          </>
        )}
        {store.status === "ditangguhkan" && (
          <ActionDialog {...decide("aktif")} label="Aktifkan lagi" busy="Mengaktifkan..." title={`Aktifkan ${store.name} lagi?`}>
            <p>Toko dan produknya kembali tampil di katalog.</p>
          </ActionDialog>
        )}
      </div>
    </li>
  );
}
