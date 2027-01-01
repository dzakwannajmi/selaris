import { useId } from "react";
import type { CategorySlug } from "@/features/katalog/types";
import { craftColor } from "@/lib/craft-color";

/*
 * Drawn stand-ins until real product photos arrive. They show the kind of product and the
 * craft it comes from; they are not a record of an authentic motif.
 */

interface Shape {
  /** First word(s) of the product name. */
  match: string;
  body: string;
  /** Lines drawn on top: folds, handles, seams. */
  lines?: string;
  /** Solid parts behind the body, such as handles and legs. */
  back?: string;
  /** The body has a cut-out, such as the loop of a scarf. */
  hollow?: boolean;
}

const SHAPES: Shape[] = [
  {
    match: "Kain",
    body: "M42 52q0-8 8-8h100q8 0 8 8v96q0 8-8 8H50q-8 0-8-8z",
    lines: "M42 84h116M42 120h116M150 44v40M150 120v36",
  },
  {
    match: "Selendang",
    body: "M70 34h42l-6 128H58zM112 34h30l8 100h-40z",
    lines: "M58 162v10M68 162v10M78 162v10M88 162v10M98 162v10M114 134v10M126 134v10M138 134v10",
  },
  {
    match: "Syal",
    hollow: true,
    body: "M100 38c34 0 54 14 54 32s-20 30-54 30-54-12-54-30 20-32 54-32zm0 20c-18 0-28 5-28 12s10 12 28 12 28-5 28-12-10-12-28-12zM84 96l32 2 10 68H88z",
    lines: "M90 166v9M100 166v9M110 166v9M120 166v9",
  },
  {
    match: "Kemeja",
    body: "M78 40l22 14 22-14 38 22-14 32-16-7v75H70V87l-16 7-14-32z",
    lines: "M100 54v108M78 40l12 24 10-10 10 10 12-24",
  },
  {
    match: "Taplak",
    body: "M50 62h100l18 74q-10 10-20 0t-20 0-20 0-20 0-20 0-20 0-16 0z",
    lines: "M50 62h100M50 62l-8 40M150 62l8 40",
  },
  {
    match: "Tas",
    body: "M44 86h112l-8 72q-1 6-7 6H59q-6 0-7-6z",
    back: "M72 90c0-60 56-60 56 0",
    lines: "M44 98h112",
  },
  {
    match: "Topi",
    body: "M100 104c46 0 76 10 76 22s-30 22-76 22-76-10-76-22 30-22 76-22zM62 122c0-46 12-70 38-70s38 24 38 70c-20 9-56 9-76 0z",
    lines: "M61 114c20 10 58 10 78 0",
  },
  {
    match: "Bakul",
    body: "M40 72h120l-16 78q-2 10-12 10H68q-10 0-12-10z",
    lines: "M40 72h120M42 84h116",
  },
  {
    match: "Tikar",
    body: "M34 64h118v80H34zM152 58a11 46 0 0 1 0 92 11 46 0 0 1 0-92z",
    lines: "M34 72h108M34 136h108",
  },
  {
    match: "Kotak",
    body: "M38 88l62-24 62 24v56l-62 24-62-24z",
    lines: "M38 88l62 24 62-24M100 112v56M82 86q18-12 36 0",
  },
  {
    match: "Dompet",
    body: "M36 66q0-6 6-6h116q6 0 6 6v72q0 6-6 6H42q-6 0-6-6z",
    lines: "M36 66l64 44 64-44M96 110h8",
  },
  {
    match: "Lampit",
    body: "M30 70h122v66H30zM152 62a12 41 0 0 1 0 82 12 41 0 0 1 0-82z",
    lines: "M42 70v66M54 70v66M66 70v66M78 70v66M90 70v66M102 70v66M114 70v66M126 70v66",
  },
  {
    match: "Keranjang",
    body: "M42 92h116l-12 62q-2 8-10 8H64q-8 0-10-8z",
    back: "M52 94c0-72 96-72 96 0",
    lines: "M42 92h116M44 104h112",
  },
  {
    match: "Nampan",
    body: "M100 62c44 0 74 16 74 38s-30 38-74 38-74-16-74-38 30-38 74-38z",
    lines: "M100 74c34 0 58 11 58 26s-24 26-58 26-58-11-58-26 24-26 58-26z",
  },
  {
    match: "Kursi",
    body: "M62 36q38-14 76 0l-4 62H66zM54 102h92v20H54z",
    back: "M62 120l-6 48M138 120l6 48M74 120v36M126 120v36",
  },
  {
    match: "Tudung",
    body: "M32 138c0-52 30-78 68-78s68 26 68 78z",
    back: "M100 60v-14M92 46h16",
    lines: "M32 138h136M40 122h120",
  },
  {
    match: "Vas",
    body: "M80 40h40l-6 26c30 14 34 74 8 98H78c-26-24-22-84 8-98z",
    lines: "M80 40h40M86 66h28",
  },
];

const FALLBACK = SHAPES[0];

function SasiranganLines({ name }: { name: string }) {
  const line = /Gigi/.test(name)
    ? "M0 26l10-14 10 14 10-14 10 14"
    : /Naga|Ombak/.test(name)
      ? "M0 20q10-16 20 0t20 0"
      : /Kulat|Tampuk/.test(name)
        ? "M20 9a11 11 0 1 1 0 22 11 11 0 1 1 0-22M0 20h9M31 20h9"
        : "M20 6l14 14-14 14L6 20zM0 20h6M34 20h6";
  return (
    <>
      <path d={line} className="fill-none stroke-kapas/25" strokeWidth="9" />
      <path
        d={line}
        className="fill-none stroke-kapas"
        strokeWidth="2.2"
        strokeDasharray="4 2.6"
        strokeLinecap="round"
      />
    </>
  );
}

function PurunLines() {
  return (
    <>
      <path d="M0 5h10M0 15h10M10 25h10M10 35h10M20 5h10M20 15h10M30 25h10M30 35h10" className="stroke-tinta/25" strokeWidth="9" />
      <path d="M0 10h10M20 10h10M10 30h10M30 30h10M15 0v20M35 0v20M5 20v20M25 20v20" className="stroke-kapas/45" strokeWidth="1.4" />
    </>
  );
}

function RotanLines() {
  return (
    <>
      <path d="M0 8h40M0 28h40M8 0v40M28 0v40" className="stroke-kapas/55" strokeWidth="4" />
      <path d="M0 40L40 0M-10 10L10-10M30 50L50 30M0 0l40 40" className="stroke-tinta/30" strokeWidth="3" />
    </>
  );
}

/** Pattern of one craft, used as a fill. */
export function CraftPattern({
  id,
  category,
  name,
  scale = 0.8,
}: {
  id: string;
  category: CategorySlug;
  name: string;
  scale?: number;
}) {
  const color = craftColor(category, name).fill;
  return (
    <pattern
      id={id}
      width="40"
      height="40"
      patternUnits="userSpaceOnUse"
      patternTransform={`scale(${scale})`}
    >
      <rect width="40" height="40" className={color} />
      {category === "sasirangan" && <SasiranganLines name={name} />}
      {category === "anyaman-purun" && <PurunLines />}
      {category === "rotan" && <RotanLines />}
    </pattern>
  );
}

export function ProductIllustration({ name, category }: { name: string; category: CategorySlug }) {
  const id = `m${useId().replace(/\W/g, "")}`;
  const shape = SHAPES.find((item) => name.startsWith(item.match)) ?? FALLBACK;
  return (
    <svg viewBox="6 18 188 188" className="size-full" aria-hidden="true" focusable="false">
      <defs>
        <CraftPattern id={id} category={category} name={name} />
      </defs>
      {shape.back && (
        <path d={shape.back} className="fill-none stroke-serat-kopi" strokeWidth="7" strokeLinecap="round" />
      )}
      <path d={shape.body} fill={`url(#${id})`} fillRule={shape.hollow ? "evenodd" : "nonzero"} />
      <path d={shape.body} className="fill-none stroke-tinta/25" strokeWidth="1.5" />
      {shape.lines && (
        <path d={shape.lines} className="fill-none stroke-tinta/45" strokeWidth="2" strokeLinecap="round" />
      )}
    </svg>
  );
}
