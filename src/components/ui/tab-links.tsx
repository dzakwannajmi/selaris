import Link from "next/link";

type TabLinksProps = { label: string; tabs: { href: string; label: string; active: boolean }[] };

/** Filters that live in the address, so they can be shared and work with the back button. */
export function TabLinks({ label, tabs }: TabLinksProps) {
  return (
    <nav aria-label={label} className="tanpa-bilah-gulir -mx-5 overflow-x-auto px-5 py-1">
      <ul className="flex gap-2">
        {tabs.map((tab) => (
          <li key={tab.href} className="shrink-0">
            <Link
              href={tab.href}
              aria-current={tab.active ? "page" : undefined}
              className="inline-flex min-h-11 items-center rounded-full border border-garis px-4 hover:bg-pil aria-[current=page]:border-ulin aria-[current=page]:bg-ulin aria-[current=page]:text-kapas"
            >
              {tab.label}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}
