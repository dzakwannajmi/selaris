import type { Metadata } from "next";
import ShopLayout from "./(toko)/layout";
import ShopNotFound from "./(toko)/not-found";

export const metadata: Metadata = { title: "Halaman tidak ditemukan" };

export default function NotFound() {
  return (
    <ShopLayout>
      <ShopNotFound />
    </ShopLayout>
  );
}
