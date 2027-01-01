import type { CategorySlug } from "@/features/katalog/types";

/* The colours a seller can choose and the filter offers. A product without a picture is drawn in one picked from its name. */
const DYES = [
  { fill: "fill-celup-merah", swatch: "bg-celup-merah", label: "Merah" },
  { fill: "fill-celup-biru", swatch: "bg-celup-biru", label: "Biru" },
  { fill: "fill-celup-hijau", swatch: "bg-celup-hijau", label: "Hijau" },
  { fill: "fill-celup-ungu", swatch: "bg-celup-ungu", label: "Ungu" },
  { fill: "fill-celup-kuning", swatch: "bg-celup-kuning", label: "Kuning" },
];
const FIBRES = [
  { fill: "fill-serat-jerami", swatch: "bg-serat-jerami", label: "Krem jerami" },
  { fill: "fill-serat-lumut", swatch: "bg-serat-lumut", label: "Hijau lumut" },
  { fill: "fill-serat-kopi", swatch: "bg-serat-kopi", label: "Cokelat kopi" },
  { fill: "fill-serat-madu", swatch: "bg-serat-madu", label: "Cokelat madu" },
];

/* Never picked for a drawing, only offered to sellers. */
const PICTURE_ONLY = [
  { fill: "fill-celup-oranye", swatch: "bg-celup-oranye", label: "Oranye" },
  { fill: "fill-tinta", swatch: "bg-tinta", label: "Hitam" },
];

export const COLORS = [...DYES, ...PICTURE_ONLY, ...FIBRES];

export function hash(text: string): number {
  let value = 7;
  for (const char of text) value = (value * 31 + char.charCodeAt(0)) >>> 0;
  return (value ^ (value >>> 11)) >>> 0;
}

export function craftColor(category: CategorySlug, name: string) {
  const colors = category === "sasirangan" ? DYES : FIBRES;
  return colors[hash(name) % colors.length];
}
