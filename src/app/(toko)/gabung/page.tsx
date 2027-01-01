import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { button } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { Notice } from "@/components/ui/notice";
import { requireUser } from "@/features/akun/session";
import { getMyStore } from "@/features/toko/queries";
import { StoreForm } from "@/features/toko/store-form";

export const metadata: Metadata = { title: "Buka toko" };

export default function JoinPage() {
  return (
    <div className="wadah max-w-2xl! pt-7">
      <h1 className="text-2xl font-medium md:text-[1.75rem]">Buka toko di Selaris</h1>
      <Suspense fallback={<p role="status" className="py-16 text-center text-abu">Memuat...</p>}>
        <JoinContent />
      </Suspense>
    </div>
  );
}

async function JoinContent() {
  const user = await requireUser("/gabung");
  const store = await getMyStore(user.id);

  if (store?.status === "menunggu_verifikasi") {
    return (
      <div className="mt-6">
        <EmptyState title={`${store.name} sedang diperiksa admin.`}>
          <p>Produk bisa ditambah setelah toko disetujui. Buka lagi halaman ini untuk melihat hasilnya.</p>
          <Link href="/katalog" className={button.secondary}>Lihat katalog</Link>
        </EmptyState>
      </div>
    );
  }
  if (store && store.status !== "ditolak") {
    return (
      <div className="mt-6">
        <EmptyState title={store.status === "aktif" ? `${store.name} sudah aktif.` : `${store.name} sedang ditangguhkan.`}>
          <Link href="/mitra" className={button.primary}>Buka dashboard toko</Link>
        </EmptyState>
      </div>
    );
  }
  return (
    <div className="mt-3 grid gap-6">
      {store ? (
        <Notice tone="bad"><p>Pengajuan toko ditolak: {store.reason} Perbaiki isian di bawah, lalu ajukan lagi.</p></Notice>
      ) : (
        <p>Isi data toko Anda. Admin memeriksanya dulu sebelum toko tampil di katalog.</p>
      )}
      <StoreForm
        mode="open"
        values={store
          ? { name: store.name, city: store.city, phone: store.phone, description: store.description, address: store.address, shippingFee: String(store.shippingFee), paymentInfo: store.paymentInfo }
          : {}}
      />
    </div>
  );
}
