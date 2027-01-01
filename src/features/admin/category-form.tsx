"use client";

import { useActionState } from "react";
import { button } from "@/components/ui/button";
import { Field, TextArea } from "@/components/ui/field";
import { FormMessage, useErrorFocus } from "@/components/ui/form-parts";
import { EMPTY_STATE } from "@/lib/form";
import { saveCategory } from "./actions";
import type { AdminCategory } from "./queries";

/** Changes one category, or adds one when none is given. */
export function CategoryForm({ category }: { category?: AdminCategory }) {
  const [state, submit, pending] = useActionState(saveCategory, EMPTY_STATE);
  const form = useErrorFocus(state);

  return (
    <form ref={form} action={submit} noValidate className="grid gap-4">
      <FormMessage>{state.message}</FormMessage>
      {category && <input type="hidden" name="id" value={category.id} />}
      <Field label="Nama kategori" name="name" maxLength={50} required defaultValue={state.values.name ?? category?.name} error={state.errors.name} />
      <TextArea
        label="Deskripsi"
        hint="Tampil di beranda, paling panjang 200 huruf."
        name="description"
        rows={2}
        maxLength={200}
        defaultValue={state.values.description ?? category?.description}
        error={state.errors.description}
      />
      <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
        <button type="submit" disabled={pending} className={category ? button.secondary : button.primary}>
          {pending ? "Menyimpan..." : category ? "Simpan" : "Tambah kategori"}
          {category && <span className="sr-only"> {category.name}</span>}
        </button>
        <p role="status" className="text-purun">{state.done && !pending ? (category ? "Tersimpan." : "Kategori ditambahkan.") : ""}</p>
      </div>
    </form>
  );
}
