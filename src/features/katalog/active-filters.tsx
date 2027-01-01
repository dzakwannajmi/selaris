import Link from "next/link";
import { CloseIcon } from "@/components/icons";

export type Chip = { label: string; href: string };

export function ActiveFilters({ chips, className = "" }: { chips: Chip[]; className?: string }) {
  return (
    <ul className={`flex flex-wrap gap-2 ${className}`} aria-label="Filter aktif">
      {chips.map((chip) => (
        <li key={chip.label}>
          <Link href={chip.href} scroll={false} className="inline-flex min-h-11 items-center gap-2 rounded-full border border-ulin bg-kapas px-3 hover:bg-ulin-muda">
            <span className="sr-only">Lepas filter </span>
            {chip.label}
            <CloseIcon className="size-4" />
          </Link>
        </li>
      ))}
    </ul>
  );
}
