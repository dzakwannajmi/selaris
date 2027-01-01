"use client";

import Link from "next/link";
import { useState, useTransition } from "react";
import { EditIcon } from "@/components/icons";
import { ActionDialog } from "@/components/ui/action-dialog";
import { attempt } from "@/lib/attempt";
import { deleteProduct, setProductActive } from "./actions";

const small = "inline-flex min-h-11 items-center gap-1.5 underline underline-offset-4 disabled:opacity-60";

export function ProductActions({ id, name, isActive }: { id: string; name: string; isActive: boolean }) {
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();
  return (
    <div>
      <div className="flex flex-wrap items-center gap-x-4">
        <Link href={`/mitra/produk/${id}`} className={small}><EditIcon /> Ubah<span className="sr-only"> {name}</span></Link>
        <button
          type="button"
          disabled={pending}
          onClick={() => startTransition(async () => setError((await attempt(() => setProductActive({ id, isActive: !isActive }))).error))}
          className={small}
        >
          {isActive ? "Nonaktifkan" : "Aktifkan"}<span className="sr-only"> {name}</span>
        </button>
        <ActionDialog label="Hapus" busy="Menghapus..." title={`Hapus ${name}?`} action={deleteProduct} hidden={{ id }} danger className={`${small} text-bahaya`}>
          <p>Produk dan fotonya hilang dari toko dan tidak bisa dikembalikan. Kalau hanya sedang kosong, nonaktifkan saja.</p>
        </ActionDialog>
      </div>
      {error && <p role="alert" className="text-bahaya">{error}</p>}
    </div>
  );
}
