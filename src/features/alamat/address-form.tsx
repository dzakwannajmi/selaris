"use client";

import { useActionState, useState, useTransition } from "react";
import { button } from "@/components/ui/button";
import { Field, Select, TextArea } from "@/components/ui/field";
import { FormMessage, useErrorFocus } from "@/components/ui/form-parts";
import { attempt } from "@/lib/attempt";
import { EMPTY_STATE, type FormState } from "@/lib/form";
import { KOTA } from "@/lib/kota";
import { deleteAddress, saveAddress } from "./actions";
import { PROVINCES, type Address } from "./schema";

type AddressFormProps = {
  /** Null for a new address. */
  address: Address | null;
  contact: { name: string; phone: string };
  onSaved: () => void;
  /** Back to the list; missing when there is no list yet. */
  onBack?: () => void;
};

export function AddressForm({ address, contact, onSaved, onBack }: AddressFormProps) {
  const start: Record<string, string> = address ? { ...address } : { ...contact, province: "Kalimantan Selatan" };
  // Not in an effect: once the first address is saved the list replaces this form, and its effects never run.
  const save = async (previous: FormState, formData: FormData) => {
    const next = await saveAddress(previous, formData);
    if (next.done) onSaved();
    return next;
  };
  const [state, submit, pending] = useActionState(save, { ...EMPTY_STATE, values: start });
  const [removeError, setRemoveError] = useState<string | null>(null);
  const [removing, startRemoving] = useTransition();
  const form = useErrorFocus(state);
  const { values, errors } = state;

  const remove = (id: string) =>
    startRemoving(async () => {
      const { error } = await attempt(() => deleteAddress({ id }));
      setRemoveError(error);
      if (!error) onBack?.();
    });

  return (
    <form ref={form} action={submit} noValidate className="grid gap-5 p-5">
      <FormMessage>{state.message ?? removeError}</FormMessage>
      <input type="hidden" name="id" value={address?.id ?? ""} />
      <Field label="Nama penerima" name="name" autoComplete="shipping name" required maxLength={100} defaultValue={values.name} error={errors.name} />
      <Field label="Nomor telepon" name="phone" type="tel" autoComplete="shipping tel" required maxLength={20} defaultValue={values.phone} error={errors.phone} />
      <TextArea label="Alamat" hint="Nama jalan, nomor rumah, RT/RW, dan kelurahan." name="street" rows={3} autoComplete="shipping street-address" required maxLength={300} defaultValue={values.street} error={errors.street} />
      <Field label="Kecamatan" name="district" autoComplete="shipping address-level3" required maxLength={60} defaultValue={values.district} error={errors.district} />
      <Field label="Kota atau kabupaten" name="city" list="daftar-kota" autoComplete="shipping address-level2" required maxLength={60} defaultValue={values.city} error={errors.city} />
      <datalist id="daftar-kota">{KOTA.map((city) => <option key={city} value={city} />)}</datalist>
      <Select key={values.province} label="Provinsi" name="province" autoComplete="shipping address-level1" required defaultValue={values.province} error={errors.province}>
        {PROVINCES.map((province) => <option key={province}>{province}</option>)}
      </Select>
      <Field label="Kode pos" name="postalCode" inputMode="numeric" autoComplete="shipping postal-code" required maxLength={5} defaultValue={values.postalCode} error={errors.postalCode} />
      <div className="grid gap-3">
        <button type="submit" disabled={pending || removing} className={button.primary}>{pending ? "Menyimpan..." : "Simpan dan pakai"}</button>
        {onBack && <button type="button" onClick={onBack} className={button.secondary}>Kembali</button>}
        {address && (
          <button type="button" disabled={pending || removing} onClick={() => remove(address.id)} className="min-h-11 font-medium text-bahaya">
            {removing ? "Menghapus..." : "Hapus alamat ini"}
          </button>
        )}
      </div>
    </form>
  );
}
