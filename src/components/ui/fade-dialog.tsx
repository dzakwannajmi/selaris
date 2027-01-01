"use client";

import { useId } from "react";
import { CloseIcon } from "../icons";

/* The dialog and its backdrop fade in and out; starting: gives the values it fades from. */
export const fade = [
  "opacity-0 translate-y-4 open:opacity-100 open:translate-y-0 starting:open:opacity-0 starting:open:translate-y-4",
  "transition-[opacity,translate,display,overlay] transition-discrete duration-500 ease-out motion-reduce:transition-none",
  "backdrop:bg-tinta/0 open:backdrop:bg-tinta/45 starting:open:backdrop:bg-tinta/0",
  "backdrop:transition-[background-color,display,overlay] backdrop:transition-discrete backdrop:duration-500",
].join(" ");

type FadeDialogProps = {
  ref: React.Ref<HTMLDialogElement>;
  title: string;
  /** Stays in place under the scrolling content. */
  footer?: React.ReactNode;
  wide?: boolean;
  children: React.ReactNode;
};

/** A centred dialog that appears slowly. Closes with the button, Escape, or a click outside. */
export function FadeDialog({ ref, title, footer, wide = false, children }: FadeDialogProps) {
  const titleId = useId();
  return (
    <dialog
      ref={ref}
      aria-labelledby={titleId}
      onClick={(event) => event.target === event.currentTarget && event.currentTarget.close()}
      className={`m-auto w-[calc(100%-2rem)] ${wide ? "max-w-2xl" : "max-w-lg"} overflow-hidden rounded-kartu bg-kapas p-0 text-left text-tinta ${fade}`}
    >
      <div className="flex max-h-[min(42rem,calc(100dvh-2rem))] flex-col">
        <div className="flex items-start gap-4 border-b border-garis-halus py-4 pr-3 pl-6">
          <h2 id={titleId} className="flex-1 pt-2 text-xl leading-snug">{title}</h2>
          <form method="dialog">
            <button className="grid size-11 shrink-0 place-items-center rounded-full hover:bg-pil">
              <CloseIcon className="size-7" />
              <span className="sr-only">Tutup</span>
            </button>
          </form>
        </div>
        {/* Focusable so that keyboard users can scroll it. */}
        <div tabIndex={0} role="group" aria-label={title} className="overflow-y-auto">
          {children}
        </div>
        {footer && <div className="border-t border-garis-halus p-4">{footer}</div>}
      </div>
    </dialog>
  );
}
