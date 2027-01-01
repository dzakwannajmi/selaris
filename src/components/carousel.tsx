"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { ChevronLeftIcon, ChevronRightIcon } from "./icons";

const arrow =
  "absolute top-[34%] z-10 hidden md:grid size-12 -translate-y-1/2 place-items-center rounded-full bg-kapas text-tinta shadow-md transition hover:bg-pil disabled:cursor-default disabled:opacity-40 disabled:hover:bg-kapas";

/** Horizontal product row. Works by swiping, with the keyboard, and with the arrow buttons. */
export function Carousel({ label, children }: { label: string; children: React.ReactNode }) {
  const track = useRef<HTMLUListElement>(null);
  const [edges, setEdges] = useState({ start: true, end: false });

  const update = useCallback(() => {
    const element = track.current;
    if (!element) return;
    setEdges({
      start: element.scrollLeft <= 4,
      end: element.scrollLeft + element.clientWidth >= element.scrollWidth - 4,
    });
  }, []);

  useEffect(() => {
    const element = track.current;
    if (!element) return;
    const observer = new ResizeObserver(update);
    observer.observe(element);
    return () => observer.disconnect();
  }, [update]);

  const move = (direction: 1 | -1) => {
    const element = track.current;
    element?.scrollBy({ left: direction * element.clientWidth * 0.85, behavior: "smooth" });
  };

  return (
    <div className="relative">
      <button type="button" className={`${arrow} -left-4 xl:-left-5`} onClick={() => move(-1)} disabled={edges.start}>
        <ChevronLeftIcon className="size-10" />
        <span className="sr-only">{label} sebelumnya</span>
      </button>
      <ul
        ref={track}
        onScroll={update}
        className="tanpa-bilah-gulir flex snap-x gap-4 overflow-x-auto scroll-smooth pb-2 *:w-[42%] *:shrink-0 *:snap-start sm:*:w-[calc(33.333%-11px)] lg:*:w-[calc(25%-12px)]"
      >
        {children}
      </ul>
      <button type="button" className={`${arrow} -right-4 xl:-right-5`} onClick={() => move(1)} disabled={edges.end}>
        <ChevronRightIcon className="size-10" />
        <span className="sr-only">{label} berikutnya</span>
      </button>
    </div>
  );
}
