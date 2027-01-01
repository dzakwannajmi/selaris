"use client";

import { useEffect } from "react";
import { button } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";

/** Shown by error.tsx when a page could not read its data. */
export function LoadError({ error, retry }: { error: unknown; retry: () => void }) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <EmptyState title="Data tidak bisa dimuat.">
      <p>Periksa koneksi, lalu coba lagi.</p>
      <button type="button" className={button.primary} onClick={() => retry()}>Coba lagi</button>
    </EmptyState>
  );
}
