import "server-only";
import { redirect } from "next/navigation";
import { Notice } from "@/components/ui/notice";
import { requireRole } from "@/features/akun/session";
import { getMyStore, type MyStore } from "./queries";

/** The signed-in seller and their store, for every page under /mitra. */
export async function requireStore(path: string): Promise<{ userId: string; store: MyStore }> {
  const user = await requireRole("seller", path);
  const store = await getMyStore(user.id);
  return store ? { userId: user.id, store } : redirect("/gabung");
}

export function SuspendedNotice({ store }: { store: MyStore }) {
  if (store.status !== "ditangguhkan") return null;
  return (
    <Notice tone="bad">
      <p>Toko sedang ditangguhkan admin: {store.reason} Produk tidak tampil di katalog dan belum bisa diubah. Pesanan yang sudah masuk tetap bisa diproses.</p>
    </Notice>
  );
}
