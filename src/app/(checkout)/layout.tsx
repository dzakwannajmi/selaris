import Image from "next/image";
import Link from "next/link";
import { ChevronLeftIcon } from "@/components/icons";

/** Only the logo and the way back, so nothing distracts from finishing the order. */
export default function CheckoutLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <header className="border-b border-garis-halus">
        <div className="wadah flex items-center justify-between gap-4 py-3">
          <Link href="/" className="flex min-h-11 items-center">
            <Image src="/logo-selaris.svg" alt="Selaris" width={97} height={48} className="h-10 w-auto md:h-12" preload unoptimized />
          </Link>
          <Link href="/keranjang" className="inline-flex min-h-11 items-center gap-1 hover:text-ulin-terang"><ChevronLeftIcon /> Keranjang</Link>
        </div>
      </header>
      <main className="pb-20">{children}</main>
    </>
  );
}
