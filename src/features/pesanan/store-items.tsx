"use client";

import { useId, useState } from "react";
import { ExpandIcon, StoreIcon } from "@/components/icons";
import { ProductThumb } from "@/components/product-thumb";
import type { CartStore } from "@/features/keranjang/queries";
import { formatRupiah } from "@/lib/format";

/** What will be ordered from one store. The list can be folded away. */
export function StoreItems({ store }: { store: CartStore }) {
  const [open, setOpen] = useState(true);
  const listId = useId();
  const pieces = store.lines.reduce((sum, line) => sum + line.quantity, 0);

  return (
    <section aria-label={`Pesanan dari ${store.name}`} className="rounded-kartu bg-kartu p-2 md:p-3">
      <h2 className="flex min-h-11 items-center gap-2 px-2 font-medium"><StoreIcon /> {store.name} ({pieces} barang)</h2>
      <ul id={listId} hidden={!open} className="mt-1 grid gap-2">
        {store.lines.map((line) => (
          <li key={line.id} className="flex gap-4 rounded-kontrol border border-garis-halus bg-kapas p-3">
            <ProductThumb name={line.name} category={line.category} photo={line.photo} sizes="(min-width: 768px) 144px, 80px" className="size-20 md:size-36" />
            <div className="flex min-w-0 flex-1 flex-col justify-between gap-2 md:py-1">
              <p className="leading-snug">{line.name}</p>
              <p className="flex flex-wrap gap-x-5 text-abu">
                {line.size && <span>Ukuran: <span className="text-tinta">{line.size}</span></span>}
                <span>Jml: <span className="text-tinta">{line.quantity}</span></span>
              </p>
              {line.quantity > line.available && <p className="text-bahaya">{line.available === 0 ? "Sudah habis" : `Stok tinggal ${line.available}`}</p>}
              <p className="text-lg font-semibold">{formatRupiah(line.price * line.quantity)}</p>
            </div>
          </li>
        ))}
      </ul>
      <button
        type="button"
        aria-expanded={open}
        aria-controls={listId}
        onClick={() => setOpen(!open)}
        className="ml-auto flex min-h-11 items-center gap-1.5 px-2 underline underline-offset-4"
      >
        {open ? "Sembunyikan barang" : "Tampilkan barang"}<span className="sr-only"> dari {store.name}</span>
        <ExpandIcon className={`size-6 ${open ? "rotate-180" : ""}`} />
      </button>
    </section>
  );
}
