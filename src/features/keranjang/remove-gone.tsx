"use client";

import { useTransition } from "react";
import { DeleteIcon } from "@/components/icons";
import { attempt } from "@/lib/attempt";
import { removeFromCart } from "./actions";

/** For rows whose product no longer exists for buyers. */
export function RemoveGone({ ids }: { ids: string[] }) {
  const [pending, startTransition] = useTransition();
  return (
    <button
      type="button"
      disabled={pending}
      onClick={() => startTransition(async () => { for (const id of ids) await attempt(() => removeFromCart({ id })); })}
      className="inline-flex min-h-11 items-center gap-1.5 font-medium underline underline-offset-4"
    >
      <DeleteIcon /> {pending ? "Menghapus..." : "Hapus dari keranjang"}
    </button>
  );
}
