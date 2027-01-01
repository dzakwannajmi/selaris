"use client";

import { useId, useRef } from "react";
import { RulerIcon } from "@/components/icons";
import { FadeDialog } from "@/components/ui/fade-dialog";

/* Example numbers for the demo. Real stores will need to enter their own. */
const GUIDE = [
  { size: "S", chest: 48, length: 68 },
  { size: "M", chest: 51, length: 70 },
  { size: "L", chest: 54, length: 72 },
  { size: "XL", chest: 57, length: 74 },
];

type SizePickerProps = {
  sizes: { label: string; stock: number }[];
  value: string;
  onChange: (label: string) => void;
};

export function SizePicker({ sizes, value, onChange }: SizePickerProps) {
  const guide = useRef<HTMLDialogElement>(null);
  const id = useId();
  const picked = sizes.find((size) => size.label === value);

  return (
    <div className="mb-5">
      <div className="flex flex-wrap items-center gap-x-3">
        <span id={id} className="text-lg font-medium">Ukuran</span>
        <span className="text-abu">{picked ? value : sizes.some((size) => size.stock > 0) ? "Belum dipilih" : "Semua habis"}</span>
        <button
          type="button"
          aria-haspopup="dialog"
          onClick={() => guide.current?.showModal()}
          className="inline-flex min-h-11 items-center gap-2 underline underline-offset-4"
        >
          <RulerIcon /> Panduan ukuran
        </button>
      </div>

      <div role="radiogroup" aria-labelledby={id} className="mt-1 flex flex-wrap gap-2">
        {sizes.map((size) => (
          <label
            key={size.label}
            className="grid h-12 min-w-14 cursor-pointer place-items-center rounded-kontrol border border-ulin px-3 has-checked:bg-ulin has-checked:text-kapas has-disabled:cursor-not-allowed has-disabled:border-garis-halus has-disabled:bg-pil has-disabled:text-abu has-disabled:line-through has-focus-visible:outline-3 has-focus-visible:outline-offset-2 has-focus-visible:outline-ulin"
          >
            <input
              type="radio"
              name={`ukuran-${id}`}
              value={size.label}
              checked={size.label === value}
              disabled={size.stock === 0}
              onChange={() => onChange(size.label)}
              className="sr-only"
            />
            <span>{size.label}</span>
            {size.stock === 0 && <span className="sr-only">, habis</span>}
          </label>
        ))}
      </div>

      {picked && picked.stock <= 3 && (
        <p className="mt-2 text-bahaya">Hanya tersisa {picked.stock} untuk ukuran {picked.label}.</p>
      )}

      <FadeDialog ref={guide} title="Panduan ukuran">
        <div className="p-6">
          <table className="w-full text-left">
            <thead>
              <tr className="border-b border-garis-halus">
                <th scope="col" className="py-2">Ukuran</th>
                <th scope="col" className="py-2">Lebar dada</th>
                <th scope="col" className="py-2">Panjang baju</th>
              </tr>
            </thead>
            <tbody>
              {GUIDE.map((row) => (
                <tr key={row.size} className="border-b border-garis-halus">
                  <th scope="row" className="py-2">{row.size}</th>
                  <td className="py-2">{row.chest} cm</td>
                  <td className="py-2">{row.length} cm</td>
                </tr>
              ))}
            </tbody>
          </table>
          <p className="mt-4 text-abu">Angka contoh untuk versi awal, bukan ukuran resmi dari toko.</p>
        </div>
      </FadeDialog>
    </div>
  );
}
