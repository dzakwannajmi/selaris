"use client";

import { useId } from "react";
import { AddIcon, RemoveIcon } from "@/components/icons";

const step = "grid size-11 place-items-center text-xl hover:bg-ulin-muda disabled:cursor-not-allowed disabled:text-garis disabled:hover:bg-transparent";

type QuantityStepperProps = {
  quantity: number;
  stock: number;
  onChange: (quantity: number) => void;
};

export function QuantityStepper({ quantity, stock, onChange }: QuantityStepperProps) {
  const labelId = useId();
  const soldOut = stock === 0;
  return (
    <div>
      <p className="flex flex-wrap items-baseline gap-x-3">
        <span id={labelId} className="text-lg font-medium">Kuantitas</span>
        <span className="text-abu">{soldOut ? "Stok habis" : `Stok: ${stock}`}</span>
      </p>
      <div className="mt-2 flex">
        <div role="group" aria-labelledby={labelId} className="flex items-center overflow-hidden rounded-full border border-garis">
          <button type="button" className={step} disabled={soldOut || quantity <= 1} onClick={() => onChange(quantity - 1)}>
            <RemoveIcon /><span className="sr-only">Kurangi jumlah</span>
          </button>
          <output aria-live="polite" className="w-14 border-x border-garis text-center leading-[2.75rem] font-medium">{soldOut ? 0 : quantity}</output>
          <button type="button" className={step} disabled={soldOut || quantity >= stock} onClick={() => onChange(quantity + 1)}>
            <AddIcon /><span className="sr-only">Tambah jumlah</span>
          </button>
        </div>
      </div>
    </div>
  );
}
