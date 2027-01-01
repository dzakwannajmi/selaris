"use client";

import { useEffect, useRef } from "react";

/**
 * Keeps a column as tall as it has ever been (from 768 px up), so folding a section inside it does
 * not shorten the row and push the sticky picture beside it. Starts over when the width changes.
 */
export function HoldHeight({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  const outer = useRef<HTMLDivElement>(null);
  const inner = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let width = 0;
    let tallest = 0;
    const observer = new ResizeObserver(([entry]) => {
      const { width: nextWidth, height } = entry.contentRect;
      if (nextWidth !== width) tallest = 0;
      width = nextWidth;
      tallest = Math.max(tallest, height);
      outer.current?.style.setProperty("--keep", `${tallest}px`);
    });
    if (inner.current) observer.observe(inner.current);
    return () => observer.disconnect();
  }, []);

  return (
    <div ref={outer} className={`md:min-h-(--keep) ${className}`}>
      <div ref={inner}>{children}</div>
    </div>
  );
}
