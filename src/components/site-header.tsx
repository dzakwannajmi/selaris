import Form from "next/form";
import Image from "next/image";
import Link from "next/link";
import { AccountLinks } from "@/features/akun/account-links";
import { FavoriteLink } from "@/features/favorit/favorite-link";
import { CartLink } from "@/features/keranjang/cart-link";
import { SearchIcon } from "./icons";

/**
 * On the landing page the bar lies over the hero photo, which already has the search box.
 * Shop pages get search, the cart, and small account links above the cart.
 */
export function SiteHeader({ landing = false }: { landing?: boolean }) {
  return (
    <header className={landing ? "relative z-20" : "border-b border-garis-halus bg-kapas"}>
      <p className="bg-pil px-5 py-2 text-center text-sm leading-snug">
        Versi awal: toko, produk, dan harga masih data contoh.
      </p>
      {!landing && (
        <nav aria-label="Akun" className="wadah flex items-center justify-end pt-2">
          <AccountLinks />
        </nav>
      )}
      <div className={landing ? "di-gelap absolute inset-x-0 top-full text-kapas" : ""}>
        <div className={`wadah flex flex-wrap items-center gap-x-3 gap-y-3 md:gap-x-6 ${landing ? "py-4" : "pt-1 pb-4"}`}>
          <Link href="/" className="flex min-h-11 shrink-0 items-center">
            <Image src="/logo-selaris.svg" alt="Selaris" width={97} height={48} className="h-10 w-auto md:h-12" preload unoptimized />
          </Link>
          {!landing && (
            <Form action="/katalog" role="search" className="relative order-last w-full md:order-none md:w-auto md:flex-1">
              <SearchIcon className="pointer-events-none absolute top-1/2 left-3.5 size-7 -translate-y-1/2 text-abu" />
              <input
                type="search"
                name="q"
                aria-label="Cari produk"
                placeholder="Cari produk"
                maxLength={100}
                className="h-12 w-full rounded-full border border-garis bg-kapas pr-4 pl-12 placeholder:text-abu"
              />
            </Form>
          )}
          <nav aria-label="Menu utama" className="ml-auto flex items-center gap-2">
            <FavoriteLink />
            {landing ? (
              <AccountLinks landing />
            ) : (
              <CartLink />
            )}
          </nav>
        </div>
      </div>
    </header>
  );
}
