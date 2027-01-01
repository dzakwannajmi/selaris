import type { Metadata } from "next";
import { Suspense } from "react";
import { Badge } from "@/components/ui/badge";
import { PageTitle } from "@/components/ui/page-title";
import { requireStore, SuspendedNotice } from "@/features/toko/my-store";
import { STORE_STATUS } from "@/features/toko/status";
import { StoreForm } from "@/features/toko/store-form";

export const metadata: Metadata = { title: "Toko" };

export default function StoreSettingsPage() {
  return (
    <Suspense fallback={<p role="status" className="py-16 text-center text-abu">Memuat data toko...</p>}>
      <StoreSettings />
    </Suspense>
  );
}

async function StoreSettings() {
  const { store } = await requireStore("/mitra/toko");
  const status = STORE_STATUS[store.status];
  return (
    <div className="grid max-w-3xl gap-6">
      <PageTitle title={store.name}><Badge tone={status.tone}>{status.label}</Badge></PageTitle>
      <SuspendedNotice store={store} />
      <StoreForm
        mode="edit"
        values={{ city: store.city, phone: store.phone, description: store.description, address: store.address, shippingFee: String(store.shippingFee), paymentInfo: store.paymentInfo }}
      />
    </div>
  );
}
