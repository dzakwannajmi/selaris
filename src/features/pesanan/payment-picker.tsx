"use client";

import { useState } from "react";
import { BankIcon, ChevronRightIcon, WalletIcon } from "@/components/icons";
import { PaymentLogo } from "@/components/payment-logo";
import { button } from "@/components/ui/button";
import { Sheet } from "@/components/ui/sheet";
import { CHANNEL_KINDS, CHANNELS, type Channel } from "./payment";

const ICONS = { "Virtual account": BankIcon, "Dompet digital": WalletIcon };

type PaymentPickerProps = {
  value: Channel | null;
  onChange: (channel: Channel) => void;
  sheet: React.RefObject<HTMLDialogElement | null>;
};

/** Card with the two kinds of payment. The bank or wallet itself is picked in a sheet. */
export function PaymentPicker({ value, onChange, sheet }: PaymentPickerProps) {
  const [kind, setKind] = useState<Channel["kind"] | null>(null);
  const [draft, setDraft] = useState<Channel | null>(null);

  const open = (next: Channel["kind"] | null) => {
    setKind(next);
    setDraft(value?.kind === next ? value : null);
    sheet.current?.showModal();
  };

  return (
    <section aria-labelledby="metode" className="rounded-kartu border border-garis-halus p-4 md:p-5">
      <div className="flex items-center justify-between gap-3">
        <h2 id="metode" className="text-lg font-medium">Metode Pembayaran</h2>
        <button type="button" aria-haspopup="dialog" onClick={() => open(value?.kind ?? null)} className="min-h-11 shrink-0 underline underline-offset-4">Lihat semua</button>
      </div>
      <ul>
        {CHANNEL_KINDS.map((group) => {
          const Icon = ICONS[group.kind];
          const chosen = value?.kind === group.kind ? value : null;
          return (
            <li key={group.kind}>
              <button type="button" aria-haspopup="dialog" onClick={() => open(group.kind)} className="flex min-h-13 w-full items-center gap-3 text-left hover:text-ulin-terang">
                {chosen ? <PaymentLogo id={chosen.id} /> : <Icon className="size-6" />}
                <span className="flex-1">{chosen ? <><span className="font-medium">{chosen.name}</span> <span className="text-abu">terpilih</span></> : group.label}</span>
                <ChevronRightIcon className="size-6" />
              </button>
            </li>
          );
        })}
      </ul>
      <p className="mt-2 text-abu">Pembayaran masih simulasi. Tidak ada uang yang berpindah.</p>

      <Sheet
        ref={sheet}
        title="Pilih Metode Pembayaran"
        footer={
          <button
            type="button"
            disabled={!draft}
            onClick={() => {
              if (draft) onChange(draft);
              sheet.current?.close();
            }}
            className={`${button.primary} w-full`}
          >
            Konfirmasi
          </button>
        }
      >
        <div role="radiogroup" aria-label="Jenis pembayaran" className="divide-y divide-garis-halus px-5">
          {CHANNEL_KINDS.map((group) => {
            const Icon = ICONS[group.kind];
            return (
              <div key={group.kind} className="py-2">
                <label className="flex min-h-12 cursor-pointer items-center gap-3">
                  <Icon className="size-6" />
                  <span className="flex-1 font-medium">{group.label}</span>
                  <input type="radio" name="jenis" checked={kind === group.kind} onChange={() => { setKind(group.kind); setDraft(null); }} className="size-5 accent-ulin" />
                </label>
                {kind === group.kind && (
                  <div className="pt-1 pb-3">
                    <p className="text-abu">{group.help}</p>
                    <p id="pilih-kanal" className="mt-4 mb-2">Pilih salah satu:</p>
                    <div role="radiogroup" aria-labelledby="pilih-kanal" className="grid grid-cols-3 gap-3">
                      {CHANNELS.filter((channel) => channel.kind === group.kind).map((channel) => (
                        <label
                          key={channel.id}
                          className="relative grid h-14 cursor-pointer place-items-center rounded-kontrol border border-garis px-3 has-checked:outline-2 has-checked:outline-ulin has-focus-visible:outline-3 has-focus-visible:outline-offset-2 has-focus-visible:outline-ulin"
                        >
                          <input type="radio" name="kanal" checked={draft?.id === channel.id} onChange={() => setDraft(channel)} className="sr-only" />
                          <PaymentLogo id={channel.id} framed={false} />
                          <span className="sr-only">{channel.name}</span>
                        </label>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </Sheet>
    </section>
  );
}
