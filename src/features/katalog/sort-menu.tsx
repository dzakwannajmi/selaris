"use client";

import Link from "next/link";
import { useRef } from "react";
import { SortIcon } from "@/components/icons";
import { button } from "@/components/ui/button";
import { Sheet } from "@/components/ui/sheet";
import { catalogHref, SORTS, type CatalogFilter } from "./schema";

/** "Urutkan" and the sheet that slides in from the right. */
export function SortMenu({ filter }: { filter: CatalogFilter }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const current = SORTS.find((sort) => sort.value === filter.urut);
  const close = () => dialog.current?.close();

  return (
    <>
      <button type="button" aria-haspopup="dialog" className={button.secondary} onClick={() => dialog.current?.showModal()}>
        <SortIcon /> {filter.urut ? current?.label : "Urutkan"}
      </button>
      <Sheet ref={dialog} title="Urutkan">
        <ul className="p-3">
          {SORTS.map((sort) => {
            const chosen = sort.value === filter.urut;
            return (
              <li key={sort.label}>
                <Link
                  href={catalogHref({ ...filter, urut: sort.value, hal: 1 })}
                  scroll={false}
                  aria-current={chosen ? "true" : undefined}
                  onClick={close}
                  className="flex min-h-12 items-center gap-3 rounded-kontrol px-2 hover:bg-ulin-muda"
                >
                  <span aria-hidden="true" className={`grid size-5 shrink-0 place-items-center rounded-full border ${chosen ? "border-ulin" : "border-garis"}`}>
                    <span className={`size-2.5 rounded-full ${chosen ? "bg-ulin" : ""}`} />
                  </span>
                  {sort.label}
                </Link>
              </li>
            );
          })}
        </ul>
      </Sheet>
    </>
  );
}
