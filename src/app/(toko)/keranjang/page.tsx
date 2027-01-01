import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { RecommendationRow } from "@/components/recommendation-row";
import { button } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { Notice } from "@/components/ui/notice";
import { requireUser } from "@/features/akun/session";
import { AddressPicker } from "@/features/alamat/address-picker";
import { getAddresses, getContact } from "@/features/alamat/queries";
import { getTopFinds } from "@/features/katalog/queries";
import { Amounts } from "@/features/keranjang/amounts";
import { CartRow } from "@/features/keranjang/cart-row";
import { getCart, type Cart } from "@/features/keranjang/queries";
import { RemoveGone } from "@/features/keranjang/remove-gone";
import { StoreHeader } from "@/features/keranjang/store-header";

export const metadata: Metadata = { title: "Keranjang" };

export default function CartPage() {
  return (
    <Suspense fallback={<Shell title="Keranjang"><p role="status" className="py-16 text-center text-abu">Memuat keranjang...</p></Shell>}>
      <CartContent />
    </Suspense>
  );
}

function Shell({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="wadah pt-7">
      <h1 className="text-2xl font-medium md:text-[1.75rem]">{title}</h1>
      {children}
    </div>
  );
}

async function CartContent() {
  const user = await requireUser("/keranjang");
  const [cart, addresses, contact] = await Promise.all([getCart(user.id), getAddresses(user.id), getContact(user.id)]);
  const finds = await getTopFinds(cart.stores.flatMap((store) => store.lines));

  if (cart.stores.length === 0 && cart.goneIds.length === 0) {
    return (
      <>
        <Shell title="Keranjang">
          <div className="mt-6">
            <EmptyState title="Keranjang masih kosong.">
              <Link href="/katalog" className={button.primary}>Lihat katalog</Link>
            </EmptyState>
          </div>
        </Shell>
        <RecommendationRow title="Temuan Teratas" products={finds} />
      </>
    );
  }

  return (
    <>
      <Shell title={`Keranjang (${cart.pieces})`}>
        <div className="mt-6 grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_24rem] lg:gap-8">
          <div className="grid gap-5">
            {cart.goneIds.length > 0 && (
              <Notice tone="wait">
                <p>{cart.goneIds.length} barang di keranjang sudah tidak dijual lagi.</p>
                <RemoveGone ids={cart.goneIds} />
              </Notice>
            )}
            {cart.stores.length > 0 && <AddressPicker addresses={addresses} contact={contact} />}
            {cart.stores.map((store) => (
              <section key={store.id} aria-label={`Barang dari ${store.name}`} className="rounded-kartu bg-kartu p-2 md:p-3">
                <StoreHeader store={store} />
                <ul className="grid gap-2">
                  {store.lines.map((line) => <CartRow key={line.id} line={line} />)}
                </ul>
              </section>
            ))}
          </div>
          {cart.stores.length > 0 && <Summary cart={cart} />}
        </div>
      </Shell>
      <RecommendationRow title="Temuan Teratas & Penawaran Menarik dalam Kategori Anda" products={finds} />
    </>
  );
}

function Summary({ cart }: { cart: Cart }) {
  return (
    <section aria-labelledby="ringkasan" className="lg:sticky lg:top-4">
      <h2 id="ringkasan" className="text-lg font-medium">Jumlah Pesanan</h2>
      <div className="mt-3 rounded-kartu border border-garis-halus p-5"><Amounts cart={cart} /></div>
      {cart.ready ? (
        <Link href="/checkout" className={`${button.primary} mt-4 w-full`}>Checkout ({cart.chosenPieces})</Link>
      ) : (
        <>
          <button type="button" disabled className={`${button.primary} mt-4 w-full`}>Checkout ({cart.chosenPieces})</button>
          <p className="mt-2 text-bahaya">{blocker(cart)}</p>
        </>
      )}
    </section>
  );
}

function blocker(cart: Cart): string {
  if (cart.goneIds.length > 0) return "Hapus dulu barang yang sudah tidak dijual.";
  if (cart.chosen.length === 0) return "Pilih minimal satu barang.";
  return "Ada barang yang stoknya kurang. Ubah jumlahnya atau hapus centangnya.";
}
