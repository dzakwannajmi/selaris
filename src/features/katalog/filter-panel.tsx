"use client";

import Form from "next/form";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { flushSync } from "react-dom";
import { CloseIcon, ExpandIcon, FilterIcon, SearchIcon } from "@/components/icons";
import { button } from "@/components/ui/button";
import { foldAway } from "@/components/ui/disclosure";
import { COLORS } from "@/lib/craft-color";
import { formatRupiah } from "@/lib/format";
import { KOTA } from "@/lib/kota";
import { ActiveFilters, type Chip } from "./active-filters";
import { catalogHref, PRICE_RANGE_ERROR, type CatalogFilter } from "./schema";
import type { Category, FilterOptions } from "./types";

interface FilterPanelProps {
  filter: CatalogFilter;
  categories: Category[];
  options: FilterOptions;
  chips: Chip[];
  priceError: string | null;
}

const card = "rounded-kartu border border-garis-halus bg-kapas";

/** Side cards from 1024 px; below that a full-screen dialog behind a "Filter" button. */
export function FilterPanel(props: FilterPanelProps) {
  const dialog = useRef<HTMLDialogElement>(null);
  const { chips, filter } = props;
  const resetHref = catalogHref({ urut: filter.urut });

  // The dialog would stay open behind the page if the window grows past the breakpoint.
  useEffect(() => {
    const wide = window.matchMedia("(min-width: 1024px)");
    const close = () => wide.matches && dialog.current?.close();
    wide.addEventListener("change", close);
    return () => wide.removeEventListener("change", close);
  }, []);

  return (
    <div className="min-w-0">
      <button type="button" className={`${button.secondary} w-full lg:hidden`} onClick={() => dialog.current?.showModal()}>
        <FilterIcon /> Filter{chips.length > 0 && ` (${chips.length})`}
      </button>
      <dialog ref={dialog} aria-label="Filter produk" className="m-0 h-dvh max-h-none w-full max-w-none bg-kapas text-tinta lg:hidden">
        <div className="flex h-full flex-col">
          <div className="flex items-center justify-between border-b border-garis-halus px-5 py-2">
            <p className="text-lg font-medium">Filter produk</p>
            <button type="button" className="inline-flex min-h-11 items-center gap-2 font-medium" onClick={() => dialog.current?.close()}>
              <CloseIcon /> Tutup
            </button>
          </div>
          <FilterForm {...props} mode="ponsel" onApply={() => dialog.current?.close()} />
        </div>
      </dialog>
      <div className="hidden space-y-3 lg:block">
        {chips.length > 0 && (
          <section aria-labelledby="judul-terpasang" className={`${card} p-4`}>
            <div className="flex items-center justify-between gap-3">
              <h2 id="judul-terpasang" className="font-medium">Filter terpasang</h2>
              <Link href={resetHref} scroll={false} className="inline-flex min-h-11 items-center underline underline-offset-4">
                Hapus semua
              </Link>
            </div>
            <ActiveFilters chips={chips} className="mt-1" />
          </section>
        )}
        <FilterForm {...props} mode="desktop" />
      </div>
    </div>
  );
}

const choice = "flex min-h-11 cursor-pointer items-center gap-3 py-1 leading-snug";
const choiceInput = "size-5 shrink-0 accent-ulin";
const tile =
  "relative inline-flex min-h-11 min-w-12 cursor-pointer items-center justify-center gap-2 rounded-kontrol border border-garis px-3 " +
  "has-checked:border-ulin has-checked:bg-ulin-muda has-checked:font-medium has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-ulin";
const field = "h-12 w-full min-w-0 rounded-kontrol border border-garis bg-kapas px-3 placeholder:text-abu";

const PRICE_PRESETS = [
  { min: null, max: 75_000 },
  { min: 75_000, max: 150_000 },
  { min: 150_000, max: 250_000 },
  { min: 250_000, max: null },
];

function presetLabel({ min, max }: (typeof PRICE_PRESETS)[number]): string {
  if (min === null) return `Sampai ${formatRupiah(max ?? 0)}`;
  if (max === null) return `Mulai ${formatRupiah(min)}`;
  return `${formatRupiah(min)} - ${formatRupiah(max)}`;
}

const asText = (value: number | null) => (value === null ? "" : String(value));

function readPrice(form: HTMLFormElement, name: string): number | null {
  const value = String(new FormData(form).get(name) ?? "").replace(/\D/g, "");
  return value ? Number(value) : null;
}

/** Short text beside a group title: the choice itself when there is one, otherwise how many. */
const summary = (values: string[]) => (values.length > 1 ? `${values.length} dipilih` : values[0]);

type ListName = "lokasi" | "jenis" | "toko" | "ukuran" | "warna" | "motif";

function FilterForm({
  filter,
  categories,
  options,
  priceError,
  mode,
  onApply,
}: FilterPanelProps & { mode: "desktop" | "ponsel"; onApply?: () => void }) {
  const desktop = mode === "desktop";
  const errorId = `${mode}-galat-harga`;

  // The boxes follow the address, so removing a chip or going back also updates them.
  const href = catalogHref({ ...filter, hal: 1 });
  const [picked, setPicked] = useState({ href, values: filter });
  if (picked.href !== href) setPicked({ href, values: filter });
  const values = picked.values;

  // Kept apart so that a price being typed survives ticking a box.
  const priceKey = `${filter.min}-${filter.max}`;
  const freshPrice = { key: priceKey, min: asText(filter.min), max: asText(filter.max), error: priceError };
  const [price, setPrice] = useState(freshPrice);
  if (price.key !== priceKey) setPrice(freshPrice);

  /* On the side panel a choice applies at once; in the phone dialog it waits for the button. */
  const apply = (form: HTMLFormElement | null) => desktop && form?.requestSubmit();

  const listBox = (name: ListName, value: string) => ({
    type: "checkbox" as const,
    name,
    value,
    checked: (values[name] as string[]).includes(value),
    onChange: (event: React.ChangeEvent<HTMLInputElement>) => {
      const on = event.target.checked;
      setPicked((current) => {
        const list: string[] = current.values[name];
        const next = on ? [...list, value] : list.filter((item) => item !== value);
        return { ...current, values: { ...current.values, [name]: next } };
      });
      apply(event.target.form);
    },
  });

  const radio = <K extends "kategori" | "rating">(name: K, value: CatalogFilter[K]) => ({
    type: "radio" as const,
    name,
    value: value ?? "",
    checked: values[name] === value,
    className: choiceInput,
    onChange: (event: React.ChangeEvent<HTMLInputElement>) => {
      setPicked((current) => ({ ...current, values: { ...current.values, [name]: value } }));
      apply(event.target.form);
    },
  });

  // Same rule as parseCatalogFilter, checked here so the shopper does not lose the page.
  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    const min = readPrice(event.currentTarget, "min");
    const max = readPrice(event.currentTarget, "max");
    if (min !== null && max !== null && min > max) {
      event.preventDefault();
      setPrice((current) => ({ ...current, error: PRICE_RANGE_ERROR }));
      event.currentTarget.querySelector<HTMLInputElement>("[name=min]")?.focus();
      return;
    }
    setPrice((current) => ({ ...current, error: null }));
    onApply?.();
  };

  const category = categories.find((item) => item.slug === values.kategori);

  return (
    <Form action="/katalog" scroll={!desktop} onSubmit={handleSubmit} className={desktop ? "" : "flex min-h-0 flex-1 flex-col"}>
      {filter.q && <input type="hidden" name="q" value={filter.q} />}
      {filter.urut && <input type="hidden" name="urut" value={filter.urut} />}
      <div className={desktop ? "space-y-3" : "min-h-0 flex-1 space-y-3 overflow-y-auto p-4"}>
        <Group title="Kategori" note={category?.name} open>
          <label className={choice}>
            <input {...radio("kategori", null)} /> Semua kategori
          </label>
          {categories.map((item) => (
            <label key={item.slug} className={choice}>
              <input {...radio("kategori", item.slug)} /> {item.name}
            </label>
          ))}
        </Group>

        <Group title="Jenis produk" note={summary(values.jenis)} open>
          {options.types.map((group) => (
            <div key={group.category}>
              {options.types.length > 1 && <p className="mt-2 font-medium">{group.category}</p>}
              {group.names.map((name) => (
                <label key={name} className={`${choice} ${options.types.length > 1 ? "pl-4" : ""}`}>
                  <input {...listBox("jenis", name)} className={choiceInput} /> {name}
                </label>
              ))}
            </div>
          ))}
        </Group>

        <Group title="Harga" open>
          <div className="flex items-center gap-2">
            {(["min", "max"] as const).map((name) => (
              <label key={name} className="min-w-0 flex-1">
                <span className="sr-only">{name === "min" ? "Harga terendah (Rp)" : "Harga tertinggi (Rp)"}</span>
                <input
                  name={name}
                  inputMode="numeric"
                  autoComplete="off"
                  maxLength={12}
                  value={price[name]}
                  onChange={(event) => setPrice({ ...price, [name]: event.target.value })}
                  placeholder={name === "min" ? "Rp min" : "Rp maks"}
                  aria-invalid={price.error ? true : undefined}
                  aria-describedby={price.error ? errorId : undefined}
                  className={field}
                />
              </label>
            ))}
          </div>
          {price.error && <p id={errorId} role="alert" className="mt-2 font-medium text-bahaya">{price.error}</p>}
          {desktop && <button type="submit" className={`${button.secondary} mt-2 w-full`}>Terapkan harga</button>}
          <div className="mt-2">
            {PRICE_PRESETS.map((preset) => {
              const active = price.min === asText(preset.min) && price.max === asText(preset.max);
              return (
                <button
                  key={presetLabel(preset)}
                  type="button"
                  aria-pressed={active}
                  className="group/preset flex min-h-11 w-full cursor-pointer items-center gap-3 text-left"
                  onClick={(event) => {
                    const { form } = event.currentTarget;
                    flushSync(() => setPrice({ ...price, min: asText(preset.min), max: asText(preset.max) }));
                    apply(form);
                  }}
                >
                  <span aria-hidden="true" className="grid size-5 shrink-0 place-items-center rounded-full border border-garis group-aria-pressed/preset:border-ulin">
                    <span className="size-2.5 rounded-full group-aria-pressed/preset:bg-ulin" />
                  </span>
                  {presetLabel(preset)}
                </button>
              );
            })}
          </div>
        </Group>

        {options.sizes.length > 0 && (
          <Group title="Ukuran" note={summary(values.ukuran)} open>
            <div className="flex flex-wrap gap-2">
              {options.sizes.map((size) => (
                <label key={size} className={tile}>
                  <input {...listBox("ukuran", size)} className="sr-only" />
                  {size}
                </label>
              ))}
            </div>
          </Group>
        )}

        <Group title="Warna" note={summary(values.warna)} open>
          <div className="flex flex-wrap gap-2">
            {COLORS.filter((color) => options.colors.includes(color.label)).map((color) => (
              <label key={color.label} className={tile}>
                <input {...listBox("warna", color.label)} className="sr-only" />
                <span aria-hidden="true" className={`size-4 shrink-0 rounded-sm ${color.swatch}`} />
                {color.label}
              </label>
            ))}
          </div>
        </Group>

        {options.motifs.length > 0 && (
          <Group title="Motif" note={summary(values.motif)} open={values.motif.length > 0}>
            <div className="flex flex-wrap gap-2">
              {options.motifs.map((motif) => (
                <label key={motif} className={tile}>
                  <input {...listBox("motif", motif)} className="sr-only" />
                  {motif}
                </label>
              ))}
            </div>
          </Group>
        )}

        <Group title="Toko" note={values.toko.length > 0 ? `${values.toko.length} dipilih` : undefined} open={values.toko.length > 0}>
          <SearchList label="Cari toko" items={options.stores.map((store) => ({ value: store.slug, label: store.name }))} box={(value) => listBox("toko", value)} />
        </Group>

        <Group title="Lokasi pengrajin" note={summary(values.lokasi)} open={values.lokasi.length > 0}>
          <SearchList label="Cari kota atau kabupaten" items={KOTA.map((city) => ({ value: city, label: city }))} box={(value) => listBox("lokasi", value)} />
        </Group>

        <Group title="Rating toko" note={values.rating ? `${values.rating} ke atas` : undefined} open={values.rating !== null}>
          {[null, 4, 3].map((rating) => (
            <label key={rating ?? "semua"} className={choice}>
              <input {...radio("rating", rating)} />
              {rating ? `${rating} ke atas` : "Semua rating"}
            </label>
          ))}
        </Group>
      </div>
      {!desktop && (
        <div className="flex flex-col gap-1 border-t border-garis-halus p-4">
          <button type="submit" className={button.primary}>Terapkan filter</button>
          <Link href={catalogHref({ urut: filter.urut })} onClick={onApply} className="inline-flex min-h-11 items-center justify-center underline underline-offset-4">
            Reset filter
          </Link>
        </div>
      )}
    </Form>
  );
}

/** One foldable card of the filter. It stays as the shopper left it while the results change. */
function Group({ title, note, open, children }: { title: string; note?: string; open: boolean; children: React.ReactNode }) {
  const [startOpen] = useState(open);
  return (
    <details open={startOpen} className={`group ${card} ${foldAway}`}>
      <summary className="flex min-h-14 cursor-pointer list-none items-center justify-between gap-3 px-4 [&::-webkit-details-marker]:hidden">
        <span className="font-medium">{title}</span>
        <span className="flex min-w-0 items-center gap-2">
          {note && <span className="truncate text-abu">({note})</span>}
          <ExpandIcon className="size-6 shrink-0 transition-transform duration-500 ease-in-out group-open:rotate-180 motion-reduce:transition-none" />
        </span>
      </summary>
      <fieldset className="min-w-0 px-4 pb-4">
        <legend className="sr-only">{title}</legend>
        {children}
      </fieldset>
    </details>
  );
}

function SearchList({
  label,
  items,
  box,
}: {
  label: string;
  items: { value: string; label: string }[];
  box: (value: string) => React.InputHTMLAttributes<HTMLInputElement>;
}) {
  const [query, setQuery] = useState("");
  const matches = (text: string) => text.toLowerCase().includes(query.trim().toLowerCase());

  return (
    <>
      <label className="relative block">
        <span className="sr-only">{label}</span>
        <SearchIcon className="pointer-events-none absolute top-3.5 left-3 size-5 text-abu" />
        <input
          type="search"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          // Enter would otherwise send the whole filter.
          onKeyDown={(event) => event.key === "Enter" && event.preventDefault()}
          placeholder={label}
          className={`${field} pl-10`}
        />
      </label>
      <div className="mt-2">
        {items.map((item) => (
          // Hidden, not removed: a ticked box must still be sent with the form.
          <div key={item.value} hidden={!matches(item.label)}>
            <label className={choice}>
              <input {...box(item.value)} className={choiceInput} />
              {item.label}
            </label>
          </div>
        ))}
        {!items.some((item) => matches(item.label)) && <p className="py-2 text-abu">Tidak ada yang cocok.</p>}
      </div>
    </>
  );
}
