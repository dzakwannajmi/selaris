"use client";

import Link from "next/link";
import { ExpandIcon } from "@/components/icons";
import { ProductThumb } from "@/components/product-thumb";
import { Badge } from "@/components/ui/badge";
import { addFavorite } from "@/features/favorit/store";
import { formatRupiah } from "@/lib/format";
import { changeQuantity, changeSize, removeFromCart, selectItems } from "./actions";
import { Check } from "./check";
import { LineMenu } from "./line-menu";
import type { CartLine } from "./queries";
import { useCartChange } from "./use-cart-change";

/** From this many pieces down, the row says how many are left. */
const LOW_STOCK = 5;
/** Longer lists are hard to scroll; nobody needs more of one craft item in one order. */
const MOST = 50;

export function CartRow({ line }: { line: CartLine }) {
  const { shown, change, pending, error } = useCartChange({ selected: line.selected, quantity: line.quantity, size: line.size });
  const { id, name, available } = line;
  const most = Math.min(available, MOST);
  const amounts = Array.from({ length: most }, (_, index) => index + 1);
  // Stays on the list when the stock fell below it, so the box never shows a number the buyer did not choose.
  if (shown.quantity > most) amounts.push(shown.quantity);
  const remove = () => change({}, () => removeFromCart({ id }));

  return (
    <li className="grid grid-cols-[2rem_5rem_minmax(0,1fr)] gap-x-3 gap-y-3 rounded-kontrol border border-garis-halus bg-kapas p-3 md:grid-cols-[2rem_9rem_minmax(0,1fr)] md:gap-x-4">
      <Check
        label={`Pilih ${name}`}
        checked={shown.selected}
        onChange={(selected) => change({ selected }, () => selectItems({ ids: [id], selected }))}
        className="row-span-2 -ml-3"
      />
      <Link href={`/produk/${line.productId}`} tabIndex={-1} aria-hidden="true" className="md:row-span-2">
        <ProductThumb name={name} category={line.category} photo={line.photo} sizes="(min-width: 768px) 144px, 80px" className="size-20 md:size-36" />
      </Link>
      <div className="flex min-w-0 items-start justify-between gap-1">
        <Link href={`/produk/${line.productId}`} className="inline-flex min-h-11 items-start leading-snug hover:text-ulin-terang">{name}</Link>
        <LineMenu
          name={name}
          busy={pending}
          onSave={() => {
            addFavorite(line.productId);
            remove();
          }}
          onRemove={remove}
        />
      </div>

      <div className="col-span-2 col-start-2 grid content-end gap-2.5 md:col-span-1 md:col-start-3">
        <div className="flex flex-wrap items-center gap-2.5 empty:hidden">
          {line.sizes.length > 0 && (
            <Picker label={`Ukuran ${name}`} prefix="Ukuran" value={shown.size} busy={pending} onChange={(size) => change({ size }, () => changeSize({ id, size }))}>
              {!line.sizes.some((size) => size.label === shown.size) && <option value={shown.size}>{shown.size || "Pilih"}</option>}
              {line.sizes.map((size) => (
                <option key={size.label} value={size.label} disabled={size.stock === 0 && size.label !== shown.size}>
                  {size.label}{size.stock === 0 ? " (habis)" : ""}
                </option>
              ))}
            </Picker>
          )}
          {available === 0 && <Badge tone="bad">Stok habis</Badge>}
          {available > 0 && available <= LOW_STOCK && <Badge tone="bad">Hanya {available} lagi</Badge>}
        </div>
        <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2">
          {available > 0 && (
            <Picker label={`Jumlah ${name}`} prefix="Jml:" value={String(shown.quantity)} busy={pending} onChange={(value) => change({ quantity: Number(value) }, () => changeQuantity({ id, quantity: Number(value) }))}>
              {amounts.map((amount) => <option key={amount} value={amount}>{amount}</option>)}
            </Picker>
          )}
          <p className="ml-auto text-right">
            <span className="text-lg font-semibold">{formatRupiah(line.price * shown.quantity)}</span>
            {shown.quantity > 1 && <span className="block text-sm text-abu">{formatRupiah(line.price)} per barang</span>}
          </p>
        </div>
        {available > 0 && shown.quantity > available && <p className="text-bahaya">Stok tinggal {available}. Kurangi jumlahnya.</p>}
        {error && <p role="alert" className="text-bahaya">{error}</p>}
      </div>
    </li>
  );
}

type PickerProps = { label: string; prefix: string; value: string; busy: boolean; onChange: (value: string) => void; children: React.ReactNode };

/** Small drop-down with its label written inside the box. */
function Picker({ label, prefix, value, busy, onChange, children }: PickerProps) {
  return (
    <span className="relative inline-flex items-center">
      <span aria-hidden="true" className="pointer-events-none absolute left-3 text-abu">{prefix}</span>
      <select
        aria-label={label}
        value={value}
        disabled={busy}
        onChange={(event) => onChange(event.target.value)}
        className={`field-sizing-content min-h-11 max-w-full cursor-pointer appearance-none rounded-kontrol border border-garis bg-kapas pr-9 disabled:cursor-default ${prefix === "Jml:" ? "pl-12" : "pl-[4.5rem]"}`}
      >
        {children}
      </select>
      <ExpandIcon className="pointer-events-none absolute right-2.5 size-5" />
    </span>
  );
}
