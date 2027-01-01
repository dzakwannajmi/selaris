import Link from "next/link";
import { Suspense } from "react";
import { CountBadge } from "@/components/count-badge";
import { CartIcon } from "@/components/icons";
import { getCurrentUser } from "@/features/akun/session";
import { getCartCount } from "./queries";

/** Header entry to the cart, with the number of pieces for signed-in visitors. */
export function CartLink() {
  return (
    <Link href="/keranjang" title="Keranjang" className="relative grid size-12 place-items-center rounded-full hover:bg-ulin-muda">
      <CartIcon className="size-7" />
      <span className="sr-only">Keranjang</span>
      <Suspense>
        <Count />
      </Suspense>
    </Link>
  );
}

async function Count() {
  const user = await getCurrentUser();
  const count = user ? await getCartCount(user.id) : 0;
  return (
    <>
      {count > 0 && <span className="sr-only">, {count} barang</span>}
      <CountBadge count={count} />
    </>
  );
}
