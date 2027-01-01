"use client";

import { useActionState } from "react";
import { button } from "@/components/ui/button";
import { Field, Select, TextArea } from "@/components/ui/field";
import { FormMessage, useErrorFocus } from "@/components/ui/form-parts";
import { EMPTY_STATE } from "@/lib/form";
import { KOTA } from "@/lib/kota";
import { submitStore, updateStore } from "./actions";

const FORMS = {
  open: { action: submitStore, submit: "Ajukan toko", busy: "Mengirim pengajuan..." },
  edit: { action: updateStore, submit: "Simpan perubahan", busy: "Menyimpan..." },
} as const;

export function StoreForm({ mode, values: initial }: { mode: keyof typeof FORMS; values: Record<string, string> }) {
  const { action, submit, busy } = FORMS[mode];
  const [state, send, pending] = useActionState(action, { ...EMPTY_STATE, values: initial });
  const form = useErrorFocus(state);
  const { values, errors } = state;

  return (
    <form ref={form} action={send} noValidate className="grid gap-5">
      <FormMessage>{state.message}</FormMessage>
      {mode === "open" && (
        <Field label="Nama toko" hint="Tidak bisa diganti setelah toko disetujui." name="name" required maxLength={100} defaultValue={values.name} error={errors.name} />
      )}
      {/* The key makes the browser show the value again after React resets the form. */}
      <Select key={values.city} label="Kota atau kabupaten" name="city" required defaultValue={values.city ?? ""} error={errors.city}>
        <option value="" disabled>Pilih kota atau kabupaten</option>
        {KOTA.map((city) => <option key={city}>{city}</option>)}
      </Select>
      <TextArea label="Tentang toko" hint="Ceritakan apa yang dibuat dan siapa pembuatnya." name="description" maxLength={500} defaultValue={values.description} error={errors.description} />
      <Field label="Alamat toko" name="address" autoComplete="street-address" maxLength={300} defaultValue={values.address} error={errors.address} />
      <Field label="Nomor telepon" name="phone" type="tel" autoComplete="tel" required maxLength={20} defaultValue={values.phone} error={errors.phone} />
      <Field label="Ongkir per pesanan (Rp)" hint="Satu tarif untuk semua tujuan." name="shippingFee" inputMode="numeric" required maxLength={7} defaultValue={values.shippingFee} error={errors.shippingFee} />
      <TextArea
        label="Pesan pembayaran"
        hint="Tampil ke pembeli saat membayar. Selama masih simulasi, jangan tulis nomor rekening asli."
        name="paymentInfo"
        rows={2}
        required
        maxLength={300}
        defaultValue={values.paymentInfo}
        error={errors.paymentInfo}
      />
      <div className="flex flex-wrap items-center gap-4">
        <button type="submit" disabled={pending} className={button.primary}>{pending ? busy : submit}</button>
        <p role="status" className="text-purun">{state.done && mode === "edit" && "Perubahan tersimpan."}</p>
      </div>
    </form>
  );
}
