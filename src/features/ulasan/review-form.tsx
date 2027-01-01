"use client";

import { useActionState, useEffect, useId, useRef, useState } from "react";
import { button } from "@/components/ui/button";
import { FadeDialog } from "@/components/ui/fade-dialog";
import { TextArea } from "@/components/ui/field";
import { FormMessage, useErrorFocus } from "@/components/ui/form-parts";
import { EMPTY_STATE } from "@/lib/form";
import { addReview } from "./actions";
import { COMMENT_MAX } from "./schema";
import { Star, STARS } from "./stars";

/** The button on a received item and the dialog it opens. */
export function ReviewForm({ itemId, name }: { itemId: string; name: string }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [state, submit, pending] = useActionState(addReview, EMPTY_STATE);
  const form = useErrorFocus(state);
  const [rating, setRating] = useState(0);
  const ratingError = useId();

  useEffect(() => {
    if (state.done) dialog.current?.close();
  }, [state]);

  return (
    <>
      <button type="button" aria-haspopup="dialog" onClick={() => dialog.current?.showModal()} className={button.secondary}>
        Beri ulasan<span className="sr-only"> untuk {name}</span>
      </button>
      <FadeDialog ref={dialog} title="Beri ulasan">
        <form ref={form} action={submit} noValidate className="grid gap-5 p-6">
          <FormMessage>{state.message}</FormMessage>
          <p className="font-medium">{name}</p>
          <input type="hidden" name="item" value={itemId} />
          {/* Radio buttons, so the arrow keys move between the stars. */}
          <fieldset aria-describedby={state.errors.rating ? ratingError : undefined}>
            <legend className="font-medium">
              Bintang
              {rating > 0 && <span aria-hidden="true" className="ml-2 font-normal text-abu">{rating} dari 5</span>}
            </legend>
            <div className="mt-1.5 flex items-center">
              {STARS.map((star) => (
                <label key={star} className="relative grid size-11 cursor-pointer place-items-center rounded-full hover:bg-pil has-focus-visible:outline-3 has-focus-visible:outline-tinta">
                  <input
                    type="radio"
                    name="rating"
                    value={star}
                    defaultChecked={state.values.rating === String(star)}
                    onChange={() => setRating(star)}
                    className="sr-only"
                  />
                  <Star filled={star <= rating} className="size-8" />
                  <span className="sr-only">{star} dari 5 bintang</span>
                </label>
              ))}
            </div>
            {state.errors.rating && <p id={ratingError} role="alert" tabIndex={-1} className="mt-1.5 text-bahaya">{state.errors.rating}</p>}
          </fieldset>
          <TextArea
            label="Komentar (boleh kosong)"
            hint={`Paling panjang ${COMMENT_MAX} huruf.`}
            name="comment"
            maxLength={COMMENT_MAX}
            defaultValue={state.values.comment}
            error={state.errors.comment}
          />
          <p className="text-abu">Ulasan tampil di halaman produk tanpa nama Anda, dan tidak bisa diubah atau dihapus setelah dikirim.</p>
          <div className="flex flex-wrap justify-end gap-3">
            <button type="button" onClick={() => dialog.current?.close()} className={button.secondary}>Kembali</button>
            <button type="submit" disabled={pending} className={button.primary}>{pending ? "Mengirim..." : "Kirim ulasan"}</button>
          </div>
        </form>
      </FadeDialog>
    </>
  );
}
