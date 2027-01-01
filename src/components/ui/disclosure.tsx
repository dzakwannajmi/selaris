import { ExpandIcon } from "../icons";

/* The content opens slowly where the browser can animate it (not yet in Firefox); elsewhere at once. */
export const foldAway = [
  "[interpolate-size:allow-keywords] details-content:h-0 details-content:overflow-clip details-content:opacity-0",
  "details-content:transition-[height,opacity,content-visibility] details-content:transition-discrete",
  "details-content:duration-500 motion-reduce:details-content:transition-none",
  "open:details-content:h-auto open:details-content:opacity-100",
].join(" ");

/** A section the reader can fold away. Uses the native element, so it works without JavaScript. */
export function Disclosure({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <details open className={`group border-t border-garis-halus py-2 ${foldAway}`}>
      <summary className="flex min-h-12 cursor-pointer list-none items-center justify-between gap-3 [&::-webkit-details-marker]:hidden">
        <h2 className="text-lg font-medium">{title}</h2>
        <ExpandIcon className="size-6 transition-transform duration-500 ease-in-out group-open:rotate-180 motion-reduce:transition-none" />
      </summary>
      <div className="pb-4">{children}</div>
    </details>
  );
}
