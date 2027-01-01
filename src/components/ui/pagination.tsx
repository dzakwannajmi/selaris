import Link from "next/link";
import { ChevronLeftIcon, ChevronRightIcon } from "@/components/icons";

const item = "grid size-11 place-items-center rounded-full border font-medium";

type PaginationProps = { label: string; page: number; pageCount: number; href: (page: number) => string };

export function Pagination({ label, page, pageCount, href }: PaginationProps) {
  if (pageCount <= 1) return null;
  return (
    <nav aria-label={label} className="mt-10">
      <ul className="flex flex-wrap justify-center gap-2">
        {page > 1 && (
          <li>
            <Link href={href(page - 1)} className={`${item} border-ulin text-ulin hover:bg-ulin-muda`}>
              <ChevronLeftIcon className="size-4" /><span className="sr-only">Halaman sebelumnya</span>
            </Link>
          </li>
        )}
        {Array.from({ length: pageCount }, (_, index) => index + 1).map((number) => (
          <li key={number}>
            <Link
              href={href(number)}
              aria-current={number === page ? "page" : undefined}
              className={`${item} border-ulin ${number === page ? "bg-ulin text-kapas" : "text-ulin hover:bg-ulin-muda"}`}
            >
              <span className="sr-only">Halaman </span>{number}
            </Link>
          </li>
        ))}
        {page < pageCount && (
          <li>
            <Link href={href(page + 1)} className={`${item} border-ulin text-ulin hover:bg-ulin-muda`}>
              <ChevronRightIcon className="size-4" /><span className="sr-only">Halaman berikutnya</span>
            </Link>
          </li>
        )}
      </ul>
    </nav>
  );
}
