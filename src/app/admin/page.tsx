import Link from "next/link";
import { Suspense } from "react";
import { button } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { PageTitle } from "@/components/ui/page-title";
import { getStoresForAdmin } from "@/features/admin/queries";
import { StoreCard } from "@/features/admin/store-card";
import { requireRole } from "@/features/akun/session";

export default function AdminPage() {
  return (
    <div className="grid gap-5">
      <PageTitle title="Toko yang menunggu verifikasi" />
      <Suspense fallback={<p role="status" className="py-16 text-center text-abu">Memuat antrean...</p>}>
        <Queue />
      </Suspense>
    </div>
  );
}

async function Queue() {
  await requireRole("admin", "/admin");
  const stores = await getStoresForAdmin("menunggu_verifikasi");
  if (stores.length === 0) {
    return (
      <EmptyState title="Tidak ada toko yang menunggu.">
        <Link href="/admin/toko" className={button.secondary}>Lihat semua toko</Link>
      </EmptyState>
    );
  }
  return <ul className="grid gap-4">{stores.map((store) => <StoreCard key={store.id} store={store} />)}</ul>;
}
