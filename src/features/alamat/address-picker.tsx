"use client";

import { useRef, useState, useTransition } from "react";
import { AddIcon, CheckCircleIcon, ChevronRightIcon, PinIcon } from "@/components/icons";
import { button } from "@/components/ui/button";
import { Sheet } from "@/components/ui/sheet";
import { attempt } from "@/lib/attempt";
import { chooseAddress } from "./actions";
import { AddressForm } from "./address-form";
import { addressLine, type Address } from "./schema";

type AddressPickerProps = {
  /** The one in use first. */
  addresses: Address[];
  contact: { name: string; phone: string };
  /** Lets the page open the sheet too, for example when the address is still missing. */
  sheet?: React.RefObject<HTMLDialogElement | null>;
};

/** Card with the address in use. It opens a sheet to pick, add, or change one. */
export function AddressPicker({ addresses, contact, sheet }: AddressPickerProps) {
  const ownSheet = useRef<HTMLDialogElement>(null);
  const dialog = sheet ?? ownSheet;
  const [editing, setEditing] = useState<Address | "new" | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();
  const current = addresses[0];
  const form = editing ?? (current ? null : "new");
  const title = form === "new" ? "Tambah alamat" : form ? "Ubah alamat" : "Pilih alamat pengiriman";
  const close = () => dialog.current?.close();

  const choose = (id: string) =>
    startTransition(async () => {
      const result = await attempt(() => chooseAddress({ id }));
      setError(result.error);
      if (!result.error) close();
    });

  return (
    <>
      <button
        type="button"
        aria-haspopup="dialog"
        onClick={() => dialog.current?.showModal()}
        className="flex w-full items-start gap-3 rounded-kartu border border-garis-halus p-4 text-left hover:border-garis"
      >
        <PinIcon className="mt-0.5 size-6" />
        <span className="min-w-0 flex-1">
          {current ? (
            <>
              <NameAndPhone address={current} />
              <span className="block text-abu">{addressLine(current)}</span>
            </>
          ) : (
            <>
              <span className="block font-semibold text-bahaya">Tambah alamat pengiriman</span>
              <span className="block text-abu">Tersimpan di akun Anda dan langsung terpilih saat checkout.</span>
            </>
          )}
        </span>
        <ChevronRightIcon className="size-6 self-center" />
      </button>

      <Sheet
        ref={dialog}
        title={title}
        onClose={() => setEditing(null)}
        footer={!form && <button type="button" onClick={() => setEditing("new")} className={`${button.secondary} w-full`}><AddIcon /> Tambah alamat</button>}
      >
        {form ? (
          <AddressForm
            key={form === "new" ? "new" : form.id}
            address={form === "new" ? null : form}
            contact={contact}
            onSaved={close}
            onBack={current && (() => setEditing(null))}
          />
        ) : (
          <>
            {error && <p role="alert" className="px-5 pt-4 text-bahaya">{error}</p>}
            <ul className="divide-y divide-garis-halus px-5">
              {addresses.map((address, index) => (
                <li key={address.id} className="py-4">
                  <button type="button" aria-pressed={index === 0} disabled={pending} onClick={() => choose(address.id)} className="flex w-full items-start gap-3 text-left">
                    <span className="min-w-0 flex-1">
                      <NameAndPhone address={address} />
                      <span className="block text-abu">{addressLine(address)}</span>
                    </span>
                    {index === 0 ? <CheckCircleIcon className="size-6" /> : <span aria-hidden="true" className="m-0.5 size-5 shrink-0 rounded-full border border-garis" />}
                  </button>
                  <button type="button" onClick={() => setEditing(address)} className="mt-1 inline-flex min-h-11 min-w-11 items-center underline underline-offset-4">
                    Ubah<span className="sr-only"> alamat {address.name}</span>
                  </button>
                </li>
              ))}
            </ul>
          </>
        )}
      </Sheet>
    </>
  );
}

function NameAndPhone({ address }: { address: Address }) {
  return (
    <span className="flex flex-wrap gap-x-2">
      <span className="font-semibold">{address.name}</span>
      <span aria-hidden="true" className="hidden text-garis sm:inline">|</span>
      <span>{address.phone}</span>
    </span>
  );
}
