"use client";

import Link from "next/link";
import { useState, useTransition } from "react";
import { attempt } from "@/lib/attempt";
import { addToCart } from "./actions";
import type { AddInput } from "./schema";

/** Shared by the product page and the "Pesan" dialog. */
export function useAddToCart() {
  const [error, setError] = useState<string | null>(null);
  const [added, setAdded] = useState(false);
  const [pending, startTransition] = useTransition();

  const add = (input: AddInput, open = false) => {
    setError(null);
    setAdded(false);
    startTransition(async () => {
      const result = await attempt(() => addToCart(input, `/produk/${input.productId}`, open));
      setError(result.error);
      setAdded(result.error === null);
    });
  };
  return { add, pending, error, added, clear: () => { setError(null); setAdded(false); } };
}

export function AddResult({ error, added }: { error: string | null; added: boolean }) {
  return (
    <div role="status">
      {error && <p className="text-bahaya">{error}</p>}
      {added && (
        <p className="flex flex-wrap items-center gap-x-3">
          Sudah masuk keranjang.
          <Link href="/keranjang" className="inline-flex min-h-11 items-center font-medium underline underline-offset-4">Lihat keranjang</Link>
        </p>
      )}
    </div>
  );
}
