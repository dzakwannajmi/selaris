"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";

export type DashboardLink = { href: string; label: string; icon: React.ReactNode };

/** A bar at the bottom on phones, a column at the side from 1024 px up. */
export function DashboardNav({ label, links }: { label: string; links: DashboardLink[] }) {
  const pathname = usePathname();
  // The first link is the overview, whose address is the start of all the others.
  const current = links.findLast((link) => pathname === link.href || pathname.startsWith(`${link.href}/`));
  const list = useRef<HTMLUListElement>(null);
  useEffect(() => {
    list.current?.querySelector("[aria-current=page]")?.scrollIntoView({ block: "nearest", inline: "center" });
  }, [pathname]);
  return (
    <nav aria-label={label} className="fixed inset-x-0 bottom-0 z-30 border-t border-garis-halus bg-kapas lg:sticky lg:top-6 lg:bottom-auto lg:border-0">
      <ul ref={list} className="tanpa-bilah-gulir grid auto-cols-[minmax(4.5rem,1fr)] grid-flow-col overflow-x-auto lg:auto-cols-auto lg:grid-flow-row lg:gap-1 lg:overflow-visible">
        {links.map((link) => (
          <li key={link.href}>
            <Link
              href={link.href}
              aria-current={link === current ? "page" : undefined}
              className="flex min-h-16 flex-col items-center justify-center gap-0.5 text-sm hover:bg-pil aria-[current=page]:font-semibold lg:min-h-12 lg:flex-row lg:justify-start lg:gap-3 lg:rounded-kontrol lg:px-4 lg:text-base lg:aria-[current=page]:bg-ulin lg:aria-[current=page]:text-kapas"
            >
              {link.icon}
              {link.label}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}
