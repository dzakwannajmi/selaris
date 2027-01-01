"use client";

import Link from "next/link";
import { ChevronRightIcon, StoreIcon } from "@/components/icons";
import { formatRupiah } from "@/lib/format";
import { selectItems } from "./actions";
import { Check } from "./check";
import type { CartStore } from "./queries";
import { useCartChange } from "./use-cart-change";

/** Store name with one box that ticks or unticks everything from that store. */
export function StoreHeader({ store }: { store: CartStore }) {
  const ticked = store.lines.filter((line) => line.selected).length;
  const { shown, change, error } = useCartChange({ all: ticked === store.lines.length, partly: ticked > 0 && ticked < store.lines.length });
  const ids = store.lines.map((line) => line.id);

  return (
    <div className="flex items-start pr-3 pb-2">
      <Check
        label={`Pilih semua barang dari ${store.name}`}
        checked={shown.all}
        partly={shown.partly}
        onChange={(selected) => change({ all: selected, partly: false }, () => selectItems({ ids, selected }))}
      />
      <div className="min-w-0">
        <h2>
          <Link href={`/toko/${store.slug}`} className="inline-flex min-h-11 items-center gap-2 font-medium hover:text-ulin-terang">
            <StoreIcon /> {store.name} <ChevronRightIcon />
          </Link>
        </h2>
        <p className="text-abu">Ongkir {formatRupiah(store.shippingFee)} dari {store.city}</p>
        {error && <p role="alert" className="mt-1 text-bahaya">{error}</p>}
      </div>
    </div>
  );
}
