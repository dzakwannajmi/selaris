"use client";

import { unstable_rethrow } from "next/navigation";
import { useRef, useState, useTransition } from "react";
import { UploadIcon, WalletIcon } from "@/components/icons";
import { PaymentLogo } from "@/components/payment-logo";
import { button } from "@/components/ui/button";
import { FadeDialog } from "@/components/ui/fade-dialog";
import { Notice } from "@/components/ui/notice";
import { OFFLINE } from "@/lib/attempt";
import { formatRupiah } from "@/lib/format";
import { PICTURE_TYPES, PictureError, shrinkPicture, uploadPicture } from "@/lib/upload";
import { submitProof } from "./actions";
import { findChannel, paymentNumber } from "./payment";
import { drawReceipt } from "./receipt";

type PaymentPanelProps = {
  order: { id: string; code: string; channel: string; total: number; storeName: string; paymentInfo: string | null; reason: string | null };
};

export function PaymentPanel({ order }: PaymentPanelProps) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [busy, setBusy] = useState<"pay" | "upload" | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [, startTransition] = useTransition();
  const channel = findChannel(order.channel);
  const number = paymentNumber(order.code);

  /** Both ways end the same: a picture in storage, then the order waits for the seller. */
  function send(kind: "pay" | "upload", makePicture: () => Promise<Blob>) {
    setError(null);
    setBusy(kind);
    startTransition(async () => {
      try {
        const path = await uploadPicture("payment-proofs", order.id, await makePicture());
        const result = await submitProof({ id: order.id, path });
        setError(result.error);
        if (!result.error) dialog.current?.close();
      } catch (problem) {
        unstable_rethrow(problem);
        setError(problem instanceof PictureError ? problem.message : OFFLINE);
      } finally {
        setBusy(null);
      }
    });
  }

  return (
    <section aria-labelledby="judul-bayar" className="rounded-kartu border border-ulin p-5 md:p-6">
      <h2 id="judul-bayar" className="text-lg font-medium">Selesaikan pembayaran</h2>
      {order.reason && (
        <div className="mt-3">
          <Notice tone="bad"><p>Bukti belum bisa diterima: {order.reason} Unggah bukti yang baru.</p></Notice>
        </div>
      )}
      <div className="mt-4 flex items-center gap-3">
        <PaymentLogo id={channel.id} />
        <p className="leading-snug"><span className="block font-medium">{channel.name}</span><span className="text-abu">{channel.kind}</span></p>
      </div>
      <dl className="mt-4 grid gap-4 sm:grid-cols-3">
        <div><dt className="text-abu">Nomor pembayaran</dt><dd className="font-medium tabular-nums">{number}</dd></div>
        <div><dt className="text-abu">Atas nama</dt><dd className="font-medium">{order.storeName}</dd></div>
        <div><dt className="text-abu">Jumlah</dt><dd className="font-semibold">{formatRupiah(order.total)}</dd></div>
      </dl>
      {order.paymentInfo && <p className="mt-4 whitespace-pre-line"><span className="text-abu">Pesan dari toko: </span>{order.paymentInfo}</p>}
      <div className="mt-4">
        <Notice tone="wait"><p>Ini simulasi. Nomor di atas tidak terdaftar di bank mana pun, jadi jangan mengirim uang sungguhan.</p></Notice>
      </div>

      <div className="mt-5 flex flex-wrap items-center gap-3">
        <button type="button" disabled={busy !== null} aria-haspopup="dialog" onClick={() => dialog.current?.showModal()} className={button.primary}>
          <WalletIcon /> Bayar dengan simulasi
        </button>
        <label className={`${button.secondary} cursor-pointer has-disabled:cursor-not-allowed has-disabled:opacity-60 has-focus-visible:outline-3 has-focus-visible:outline-offset-2 has-focus-visible:outline-ulin`}>
          <UploadIcon /> {busy === "upload" ? "Mengunggah..." : "Unggah foto bukti"}
          <input
            type="file"
            accept={PICTURE_TYPES}
            disabled={busy !== null}
            className="sr-only"
            onChange={(event) => {
              const file = event.target.files?.[0];
              event.target.value = "";
              if (file) send("upload", () => shrinkPicture(file));
            }}
          />
        </label>
      </div>
      {error && <p role="alert" className="mt-3 text-bahaya">{error}</p>}

      <FadeDialog ref={dialog} title={`Bayar lewat ${channel.name}`}>
        <div className="grid gap-5 p-6">
          <p>Selaris akan membuat bukti pembayaran simulasi dan mengirimnya ke {order.storeName}. Tidak ada uang yang berpindah.</p>
          <p className="flex justify-between gap-4 border-y border-garis-halus py-4 text-lg"><span>Jumlah</span><strong>{formatRupiah(order.total)}</strong></p>
          {error && <p className="text-bahaya">{error}</p>}
          <button
            type="button"
            disabled={busy !== null}
            onClick={() => send("pay", () => drawReceipt({ code: order.code, channel: channel.name, number, storeName: order.storeName, total: order.total }))}
            className={button.primary}
          >
            {busy === "pay" ? "Memproses pembayaran..." : `Bayar ${formatRupiah(order.total)}`}
          </button>
        </div>
      </FadeDialog>
    </section>
  );
}
