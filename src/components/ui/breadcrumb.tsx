import Link from "next/link";
import { ChevronRightIcon } from "@/components/icons";

export interface Crumb {
  label: string;
  href?: string;
}

export function Breadcrumb({ items }: { items: Crumb[] }) {
  return (
    <nav aria-label="Posisi halaman" className="border-b border-garis-halus">
      <ol className="wadah flex min-h-12 items-center gap-2 overflow-hidden">
        {items.map((item, index) => (
          <li key={item.label} className={`flex items-center gap-2 ${index === items.length - 1 ? "min-w-0" : "shrink-0"}`}>
            {index > 0 && <ChevronRightIcon className="size-4 text-abu" />}
            {item.href ? (
              <Link href={item.href} className="flex min-h-11 items-center font-medium hover:text-ulin-terang">{item.label}</Link>
            ) : (
              <span aria-current="page" className="truncate text-abu">{item.label}</span>
            )}
          </li>
        ))}
      </ol>
    </nav>
  );
}
