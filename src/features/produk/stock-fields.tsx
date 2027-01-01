"use client";

import { AddIcon, DeleteIcon } from "@/components/icons";
import { button } from "@/components/ui/button";
import { Field } from "@/components/ui/field";
import { SIZE_LABELS, type ProductErrors } from "./schema";

export type DraftSize = { key: number; label: string; stock: string };

type StockFieldsProps = {
  sized: boolean;
  /** An existing product keeps its kind: old orders remember the size they were made with. */
  fixed: boolean;
  stock: string;
  sizes: DraftSize[];
  errors: ProductErrors;
  onSized: (sized: boolean) => void;
  onStock: (stock: string) => void;
  onSizes: (sizes: DraftSize[]) => void;
};

export function StockFields({ sized, fixed, stock, sizes, errors, onSized, onStock, onSizes }: StockFieldsProps) {
  const change = (key: number, part: Partial<DraftSize>) => onSizes(sizes.map((size) => (size.key === key ? { ...size, ...part } : size)));

  return (
    <>
      {!fixed && (
        <fieldset>
          <legend className="font-medium">Apakah barang ini punya ukuran?</legend>
          <div className="mt-1.5 grid gap-3 sm:grid-cols-2">
            {[{ value: false, label: "Tidak, satu ukuran saja" }, { value: true, label: "Ya, misalnya S sampai XL" }].map((option) => (
              <label
                key={option.label}
                className="flex min-h-12 cursor-pointer items-center gap-3 rounded-kontrol border border-garis px-4 py-2 has-checked:border-ulin has-checked:bg-ulin-muda has-focus-visible:outline-3 has-focus-visible:outline-offset-2 has-focus-visible:outline-ulin"
              >
                <input type="radio" name="sized" checked={sized === option.value} onChange={() => onSized(option.value)} className="size-5 shrink-0 accent-ulin" />
                {option.label}
              </label>
            ))}
          </div>
        </fieldset>
      )}
      {sized ? (
        <fieldset>
          <legend className="font-medium">Stok tiap ukuran</legend>
          {errors.sizes && <p role="alert" tabIndex={-1} className="mt-1.5 text-bahaya">{errors.sizes}</p>}
          <ul className="mt-3 grid gap-4">
            {sizes.map((size, index) => (
              <li key={size.key} className="grid grid-cols-[1fr_1fr_auto] items-start gap-3">
                <Field label="Ukuran" value={size.label} maxLength={20} onChange={(event) => change(size.key, { label: event.target.value })} error={errors[`sizes.${index}.label`]} />
                <Field label="Stok" value={size.stock} inputMode="numeric" maxLength={5} onChange={(event) => change(size.key, { stock: event.target.value })} error={errors[`sizes.${index}.stock`]} />
                <button type="button" onClick={() => onSizes(sizes.filter((other) => other.key !== size.key))} className="mt-7.5 inline-flex h-12 min-w-11 items-center justify-center gap-1 text-abu hover:text-bahaya">
                  <DeleteIcon /> <span className="max-sm:sr-only">Hapus</span><span className="sr-only"> ukuran {size.label}</span>
                </button>
              </li>
            ))}
          </ul>
          <button
            type="button"
            disabled={sizes.length >= 12}
            onClick={() => onSizes([...sizes, { key: Math.max(0, ...sizes.map((size) => size.key)) + 1, label: SIZE_LABELS.find((label) => !sizes.some((size) => size.label === label)) ?? "", stock: "" }])}
            className={`${button.secondary} mt-4`}
          >
            <AddIcon /> Tambah ukuran
          </button>
        </fieldset>
      ) : (
        <Field label="Stok" hint="Jumlah barang yang siap dikirim." value={stock} inputMode="numeric" maxLength={5} onChange={(event) => onStock(event.target.value)} error={errors.stock} />
      )}
    </>
  );
}
