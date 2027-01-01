"use client";

import { useId } from "react";
import { CloseIcon } from "../icons";

const slideIn = [
  "translate-x-full transition-[translate,display,overlay] transition-discrete duration-300 motion-reduce:transition-none",
  "open:translate-x-0 starting:open:translate-x-full",
  "backdrop:bg-tinta/45",
].join(" ");

type SheetProps = {
  ref: React.Ref<HTMLDialogElement>;
  title: string;
  /** Stays at the bottom under the scrolling content. */
  footer?: React.ReactNode;
  onClose?: () => void;
  children: React.ReactNode;
};

/** A panel that slides in from the right. Closes with the button, Escape, or a click outside. */
export function Sheet({ ref, title, footer, onClose, children }: SheetProps) {
  const titleId = useId();
  return (
    <dialog
      ref={ref}
      aria-labelledby={titleId}
      onClick={(event) => event.target === event.currentTarget && event.currentTarget.close()}
      onClose={onClose}
      className={`my-0 mr-0 ml-auto h-dvh max-h-none w-full max-w-md bg-kapas p-0 text-left text-tinta sm:rounded-l-kartu ${slideIn}`}
    >
      <div className="flex h-full flex-col">
        <div className="flex items-center gap-2 border-b border-garis-halus px-3 py-2">
          <button type="button" className="grid size-11 place-items-center rounded-full hover:bg-pil" onClick={(event) => event.currentTarget.closest("dialog")?.close()}>
            <CloseIcon /><span className="sr-only">Tutup</span>
          </button>
          <h2 id={titleId} className="text-lg font-medium">{title}</h2>
        </div>
        {/* Focusable so that keyboard users can scroll it. */}
        <div tabIndex={0} role="group" aria-label={title} className="min-h-0 flex-1 overflow-y-auto">{children}</div>
        {footer && <div className="border-t border-garis-halus p-4">{footer}</div>}
      </div>
    </dialog>
  );
}
