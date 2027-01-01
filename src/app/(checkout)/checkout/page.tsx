import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { requireUser } from "@/features/akun/session";
import { getAddresses, getContact } from "@/features/alamat/queries";
import { Amounts } from "@/features/keranjang/amounts";
import { getCart } from "@/features/keranjang/queries";
import { CheckoutForm } from "@/features/pesanan/checkout-form";
import { StoreItems } from "@/features/pesanan/store-items";

export const metadata: Metadata = { title: "Cek Pesanan" };

export default function CheckoutPage() {
  return (
    <div className="wadah pt-6">
      <h1 className="text-center text-xl font-semibold">Cek Pesanan</h1>
      <Suspense fallback={<p role="status" className="py-16 text-center text-abu">Memuat pesanan...</p>}>
        <CheckoutContent />
      </Suspense>
    </div>
  );
}

async function CheckoutContent() {
  const user = await requireUser("/checkout");
  const [cart, addresses, contact] = await Promise.all([getCart(user.id), getAddresses(user.id), getContact(user.id)]);
  const orders = cart.chosen.length;
  if (orders === 0) redirect("/keranjang");

  return (
    <CheckoutForm
      addresses={addresses}
      contact={contact}
      total={cart.total}
      items={cart.chosen.map((store) => <StoreItems key={store.id} store={store} />)}
      amounts={
        <>
          <Amounts cart={cart} />
          {orders > 1 && <p className="mt-3">Barang dari {orders} toko, jadi ada {orders} pesanan dan {orders} kali pembayaran.</p>}
        </>
      }
    />
  );
}
