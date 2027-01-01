"use client";

import Link from "next/link";
import { useActionState, useRef, useState } from "react";
import { button } from "@/components/ui/button";
import { TextArea } from "@/components/ui/field";
import { FormMessage, useErrorFocus } from "@/components/ui/form-parts";
import { AddressPicker } from "@/features/alamat/address-picker";
import type { Address } from "@/features/alamat/schema";
import { EMPTY_STATE } from "@/lib/form";
import { placeOrder } from "./actions";
import type { Channel } from "./payment";
import { PaymentPicker } from "./payment-picker";

type CheckoutFormProps = {
  addresses: Address[];
  contact: { name: string; phone: string };
  total: number;
  /** What is being bought, one block for each store. */
  items: React.ReactNode;
  /** The amounts above the button. */
  amounts: React.ReactNode;
};

export function CheckoutForm({ addresses, contact, total, items, amounts }: CheckoutFormProps) {
  const [state, submit, pending] = useActionState(placeOrder, EMPTY_STATE);
  const [channel, setChannel] = useState<Channel | null>(null);
  const [notes, setNotes] = useState("");
  const [tried, setTried] = useState(false);
  const addressSheet = useRef<HTMLDialogElement>(null);
  const paymentSheet = useRef<HTMLDialogElement>(null);
  const form = useErrorFocus(state);

  const address = addresses.at(0);
  const missing = !address ? "Tambah alamat pengiriman dulu." : !channel ? "Pilih metode pembayaran dulu." : null;
  const refused = state.message ?? Object.values(state.errors).at(0);

  // Opens what is still missing instead of sending an order that would be refused.
  const check = (event: React.SubmitEvent<HTMLFormElement>) => {
    setTried(true);
    if (!missing) return;
    event.preventDefault();
    (address ? paymentSheet : addressSheet).current?.showModal();
  };

  return (
    <div className="mt-6 grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_24rem] lg:gap-8">
      <div className="grid gap-5">
        <AddressPicker addresses={addresses} contact={contact} sheet={addressSheet} />
        {items}
        <TextArea label="Catatan untuk penjual" hint="Boleh dikosongkan." rows={2} maxLength={300} value={notes} onChange={(event) => setNotes(event.target.value)} />
      </div>

      <div className="grid gap-5 lg:sticky lg:top-4">
        <PaymentPicker value={channel} onChange={setChannel} sheet={paymentSheet} />
        <section aria-labelledby="ringkasan">
          <h2 id="ringkasan" className="text-lg font-medium">Jumlah Pesanan</h2>
          <div className="mt-3 rounded-kartu border border-garis-halus p-5">
            {amounts}
            <form ref={form} action={submit} onSubmit={check} className="mt-5 grid gap-3">
              <input type="hidden" name="address" value={address?.id ?? ""} />
              <input type="hidden" name="channel" value={channel?.id ?? ""} />
              <input type="hidden" name="notes" value={notes} />
              <input type="hidden" name="expectedTotal" value={total} />
              <FormMessage>{refused}</FormMessage>
              {tried && missing && <p role="alert" className="text-bahaya">{missing}</p>}
              <button type="submit" disabled={pending} className={`${button.primary} w-full`}>{pending ? "Membuat pesanan..." : "Pesan Sekarang"}</button>
            </form>
          </div>
          <p className="mt-3 text-center text-sm text-abu">
            Dengan memesan, Anda setuju dengan <Link href="/syarat-ketentuan" className="text-tinta underline underline-offset-2">syarat dan ketentuan</Link> serta{" "}
            <Link href="/kebijakan-privasi" className="text-tinta underline underline-offset-2">kebijakan privasi</Link> Selaris.
          </p>
        </section>
      </div>
    </div>
  );
}
