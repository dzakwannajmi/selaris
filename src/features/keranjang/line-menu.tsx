"use client";

import { useEffect, useRef, useState } from "react";
import { DeleteIcon, HeartIcon, MoreIcon } from "@/components/icons";

const item = "flex min-h-11 w-full items-center gap-2.5 rounded-kontrol px-3 text-left whitespace-nowrap hover:bg-ulin-muda";

type LineMenuProps = { name: string; busy: boolean; onSave: () => void; onRemove: () => void };

/** The three dots beside a product in the cart. */
export function LineMenu({ name, busy, onSave, onRemove }: LineMenuProps) {
  const [open, setOpen] = useState(false);
  const box = useRef<HTMLDivElement>(null);
  const toggle = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!open) return;
    const outside = (event: Event) => {
      if (event.target instanceof Node && !box.current?.contains(event.target)) setOpen(false);
    };
    // On the document, because Safari does not move the focus to a button that was clicked.
    const escape = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      setOpen(false);
      toggle.current?.focus();
    };
    document.addEventListener("keydown", escape);
    document.addEventListener("pointerdown", outside);
    document.addEventListener("focusin", outside);
    return () => {
      document.removeEventListener("keydown", escape);
      document.removeEventListener("pointerdown", outside);
      document.removeEventListener("focusin", outside);
    };
  }, [open]);

  const choose = (task: () => void) => {
    setOpen(false);
    toggle.current?.focus();
    task();
  };

  return (
    <div ref={box} className="relative -mt-2 -mr-2 shrink-0">
      <button
        ref={toggle}
        type="button"
        aria-expanded={open}
        disabled={busy}
        onClick={() => setOpen(!open)}
        className="grid size-11 place-items-center rounded-full hover:bg-ulin-muda"
      >
        <MoreIcon className="size-6" /><span className="sr-only">Pilihan untuk {name}</span>
      </button>
      {open && (
        <div className="absolute top-full right-0 z-10 rounded-kartu border border-garis-halus bg-kapas p-1.5 shadow-md">
          <button type="button" className={item} onClick={() => choose(onSave)}><HeartIcon /> Pindahkan ke favorit</button>
          <button type="button" className={`${item} text-bahaya`} onClick={() => choose(onRemove)}><DeleteIcon /> Hapus</button>
        </div>
      )}
    </div>
  );
}
