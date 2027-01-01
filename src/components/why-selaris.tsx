"use client";

import { useRef } from "react";
import { CancelIcon, ShieldIcon, WalletIcon } from "./icons";
import { FadeDialog } from "./ui/fade-dialog";

const REASONS = [
  {
    title: "Toko diperiksa admin",
    detail:
      "Admin memeriksa setiap toko sebelum produknya tampil di katalog. Admin juga bisa memblokir produk atau menonaktifkan toko yang melanggar aturan.",
    icon: ShieldIcon,
  },
  {
    title: "Transfer langsung ke toko",
    detail:
      "Pembeli mentransfer ke rekening atau dompet digital milik toko, lalu mengunggah bukti pembayaran. Selaris tidak menampung uang pembeli.",
    icon: WalletIcon,
  },
  {
    title: "Bisa batal sebelum bayar",
    detail:
      "Pesanan bisa dibatalkan selama bukti pembayaran belum diunggah. Stok produknya kembali ke toko.",
    icon: CancelIcon,
  },
];

const HEADING = "Mengapa belanja di Selaris";

export function WhySelaris() {
  const dialog = useRef<HTMLDialogElement>(null);
  const open = () => dialog.current?.showModal();

  return (
    <section className="mt-6 pb-6">
      <div className="flex flex-wrap items-center justify-between gap-x-4">
        <h2 className="font-medium">{HEADING}</h2>
        <button type="button" aria-haspopup="dialog" onClick={open} className="inline-flex min-h-11 items-center underline underline-offset-4">
          Pelajari lebih lanjut
        </button>
      </div>

      <ul className="grid gap-3 sm:grid-cols-3">
        {REASONS.map(({ title, icon: Icon }) => (
          <li key={title}>
            <button
              type="button"
              aria-haspopup="dialog"
              onClick={open}
              className="relative flex h-full min-h-20 w-full items-start overflow-hidden rounded-kartu p-4 text-left leading-snug sm:min-h-32 bg-pil"
            >
              <span className="relative z-10 max-w-[75%] sm:max-w-none">{title}</span>
              <Icon className="absolute right-1 -bottom-3 size-20 text-garis/20" />
            </button>
          </li>
        ))}
      </ul>

      <FadeDialog ref={dialog} title={HEADING}>
        <ul className="space-y-6 p-6">
          {REASONS.map(({ title, detail, icon: Icon }) => (
            <li key={title} className="flex gap-4">
              <span className="grid size-12 shrink-0 place-items-center rounded-full text-ulin bg-pil">
                <Icon className="size-6" />
              </span>
              <div>
                <h3 className="pt-2.5 font-medium">{title}</h3>
                <p className="mt-2">{detail}</p>
              </div>
            </li>
          ))}
          <li className="text-abu">Pembayaran di versi awal ini masih simulasi. Tidak ada uang yang berpindah.</li>
        </ul>
      </FadeDialog>
    </section>
  );
}
