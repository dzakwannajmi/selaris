"use client";

import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import { button } from "@/components/ui/button";
import { accountHref, isAccountPage } from "./return-path";

export function GuestLinks({ landing, className }: { landing: boolean; className: string }) {
  const pathname = usePathname();
  const params = useSearchParams();
  const query = params.toString();
  const from = isAccountPage(pathname) ? params.get("dari") : pathname + (query && `?${query}`);

  if (landing) {
    return <Link href="/masuk" className={`${button.secondary} border-transparent! px-4! md:px-6!`}>Masuk / Daftar</Link>;
  }
  return (
    <>
      <Link href={accountHref("/masuk", from)} className={className}>Masuk</Link>
      <span aria-hidden="true" className="px-2 text-sm text-garis">|</span>
      <Link href={accountHref("/daftar", from)} className={className}>Daftar</Link>
    </>
  );
}
