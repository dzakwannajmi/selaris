"use client";

import { unstable_rethrow } from "next/navigation";
import { useEffect, useRef, useState, useTransition } from "react";
import { button } from "@/components/ui/button";
import { Field, Select, TextArea } from "@/components/ui/field";
import { FormMessage } from "@/components/ui/form-parts";
import type { Category, CategorySlug } from "@/features/katalog/types";
import { OFFLINE } from "@/lib/attempt";
import { PictureError, uploadPicture } from "@/lib/upload";
import { saveProduct } from "./actions";
import { PhotoPicker, type DraftPhoto } from "./photo-picker";
import { COLOR_LABELS, productErrors, SIZE_LABELS, type ProductErrors, type ProductInput } from "./schema";
import { StockFields, type DraftSize } from "./stock-fields";

export type ProductDraft = {
  id: string | null;
  name: string;
  category: CategorySlug | "";
  description: string;
  material: string;
  color: string;
  motif: string;
  care: string;
  sku: string;
  price: string;
  stock: string;
  sizes: { label: string; stock: number }[];
  photos: { path: string; url: string }[];
};

type ProductFormProps = { ownerId: string; categories: Pick<Category, "slug" | "name">[]; draft: ProductDraft };

/** Which step holds a field. Errors are shown on the step where they can be fixed. */
const STEPS = [
  { title: "Foto", fields: ["photos"] },
  { title: "Barangnya", fields: ["name", "category", "description", "material", "color", "motif", "care", "sku"] },
  { title: "Harga dan stok", fields: ["price", "stock", "sizes"] },
];
const stepOf = (field: string) => STEPS.findIndex((step) => step.fields.includes(field.split(".")[0]));

export function ProductForm({ ownerId, categories, draft }: ProductFormProps) {
  const editing = draft.id !== null;
  const [step, setStep] = useState(0);
  const [photos, setPhotos] = useState<DraftPhoto[]>(() => draft.photos.map((photo) => ({ ...photo, file: null })));
  const [text, setText] = useState({
    name: draft.name, category: draft.category, description: draft.description, price: draft.price, stock: draft.stock,
    material: draft.material, color: draft.color, motif: draft.motif, care: draft.care, sku: draft.sku,
  });
  const [sized, setSized] = useState(draft.sizes.length > 0);
  const [sizes, setSizes] = useState<DraftSize[]>(() =>
    draft.sizes.length > 0
      ? draft.sizes.map((size, key) => ({ key, label: size.label, stock: String(size.stock) }))
      : SIZE_LABELS.map((label, key) => ({ key, label, stock: "" })));
  const [errors, setErrors] = useState<ProductErrors>({});
  const [message, setMessage] = useState<string | null>(null);
  const [progress, setProgress] = useState("");
  const [pending, startTransition] = useTransition();
  const form = useRef<HTMLFormElement>(null);
  const heading = useRef<HTMLHeadingElement>(null);
  const last = step === STEPS.length - 1;

  const change = (part: Partial<typeof text>) => setText((current) => ({ ...current, ...part }));

  useEffect(() => {
    form.current?.querySelector<HTMLElement>("[data-step]:not([hidden]) :is([role=alert], [aria-invalid=true])")?.focus();
  }, [errors, message]);

  /** `paths` are only known after uploading; until then a stand-in keeps the count right. */
  const collect = (paths: string[]) => ({
    id: draft.id,
    photos: paths,
    name: text.name,
    category: text.category,
    description: text.description,
    material: text.material,
    color: text.color,
    motif: text.motif,
    care: text.care,
    sku: text.sku,
    price: text.price,
    stock: sized ? null : text.stock,
    sizes: sized ? sizes.map(({ label, stock }) => ({ label, stock })) : [],
  });

  function goTo(next: number) {
    setErrors({});
    setMessage(null);
    setStep(next);
    // Keyboard and screen reader users land at the start of the new step.
    requestAnimationFrame(() => heading.current?.focus());
  }

  function submit(event: React.SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    setMessage(null);
    const found = productErrors(collect(photos.map((photo) => photo.path || "new")));
    const here = Object.fromEntries(Object.entries(found).filter(([field]) => last || stepOf(field) === step));
    if (Object.keys(here).length > 0) {
      setErrors(here);
      setStep(Math.min(...Object.keys(here).map(stepOf)));
      return;
    }
    if (!last) return goTo(step + 1);

    startTransition(async () => {
      try {
        const uploaded = [...photos];
        for (const [index, photo] of uploaded.entries()) {
          if (photo.path || !photo.file) continue;
          setProgress(`Mengunggah foto ${index + 1} dari ${uploaded.length}...`);
          uploaded[index] = { ...photo, path: await uploadPicture("product-images", ownerId, photo.file) };
          // Kept, so that trying again does not upload the same picture twice.
          setPhotos([...uploaded]);
        }
        setProgress("Menyimpan produk...");
        // The schema has just accepted every field, the category included.
        const result = await saveProduct(collect(uploaded.map((photo) => photo.path)) as ProductInput);
        setErrors(result.errors);
        setMessage(result.message);
        const wrong = Object.keys(result.errors);
        if (wrong.length > 0) setStep(Math.min(...wrong.map(stepOf)));
      } catch (problem) {
        unstable_rethrow(problem); // A saved product ends with a redirect.
        setMessage(problem instanceof PictureError ? problem.message : OFFLINE);
      } finally {
        setProgress("");
      }
    });
  }

  return (
    <form ref={form} onSubmit={submit} noValidate className="grid gap-6">
      <div>
        <h2 ref={heading} tabIndex={-1} className="text-lg font-medium outline-none">
          Langkah {step + 1} dari {STEPS.length}: {STEPS[step].title}
        </h2>
        {/* The seam is stitched as far as the seller has come. */}
        <div aria-hidden="true" className="mt-3 grid grid-cols-3 gap-2">
          {STEPS.map((item, index) => <span key={item.title} className={`border-t-3 ${index <= step ? "border-ulin" : "border-dashed border-garis"}`} />)}
        </div>
      </div>

      <div data-step hidden={step !== 0}>
        <PhotoPicker photos={photos} error={errors.photos} onChange={(next) => { setPhotos(next); setErrors({}); }} />
      </div>
      <div data-step hidden={step !== 1} className={step === 1 ? "grid gap-5" : undefined}>
        <Field label="Nama barang" value={text.name} maxLength={150} onChange={(event) => change({ name: event.target.value })} error={errors.name} />
        <Select label="Kategori" value={text.category} onChange={(event) => change({ category: event.target.value as CategorySlug })} error={errors.category}>
          <option value="" disabled>Pilih kategori</option>
          {categories.map((category) => <option key={category.slug} value={category.slug}>{category.name}</option>)}
        </Select>
        <TextArea label="Deskripsi" hint="Ceritakan barangnya dan ukurannya." rows={6} value={text.description} maxLength={2000} onChange={(event) => change({ description: event.target.value })} error={errors.description} />
        <p className="text-abu">Rincian berikut boleh dikosongkan. Yang diisi tampil di halaman produk, dan warna serta motif ikut di filter katalog.</p>
        <Field label="Bahan" hint="Misalnya katun, purun, atau rotan." value={text.material} maxLength={60} onChange={(event) => change({ material: event.target.value })} error={errors.material} />
        <Select label="Warna utama" value={text.color} onChange={(event) => change({ color: event.target.value })} error={errors.color}>
          <option value="">Tidak disebutkan</option>
          {COLOR_LABELS.map((color) => <option key={color} value={color}>{color}</option>)}
        </Select>
        <Field label="Motif" hint="Misalnya Gigi Haruan." value={text.motif} maxLength={60} onChange={(event) => change({ motif: event.target.value })} error={errors.motif} />
        <TextArea label="Petunjuk perawatan" rows={3} value={text.care} maxLength={500} onChange={(event) => change({ care: event.target.value })} error={errors.care} />
        <Field label="Kode barang (SKU)" hint="Kalau kosong, Selaris membuatkan kode." value={text.sku} maxLength={30} onChange={(event) => change({ sku: event.target.value })} error={errors.sku} />
      </div>
      <div data-step hidden={step !== 2} className={step === 2 ? "grid gap-5" : undefined}>
        <FormMessage>{message}</FormMessage>
        <Field label="Harga (Rp)" hint="Angka saja, tanpa titik." value={text.price} inputMode="numeric" maxLength={9} onChange={(event) => change({ price: event.target.value })} error={errors.price} />
        <StockFields
          sized={sized}
          fixed={editing}
          stock={text.stock}
          sizes={sizes}
          errors={errors}
          onSized={setSized}
          onStock={(stock) => change({ stock })}
          onSizes={setSizes}
        />
      </div>

      <div className="flex flex-wrap items-center gap-3">
        {step > 0 && <button type="button" disabled={pending} onClick={() => goTo(step - 1)} className={button.secondary}>Kembali</button>}
        <button type="submit" disabled={pending} className={button.primary}>
          {pending ? "Menyimpan..." : last ? (editing ? "Simpan perubahan" : "Tampilkan di katalog") : "Lanjut"}
        </button>
        <p role="status" className="text-abu">{progress}</p>
      </div>
    </form>
  );
}
