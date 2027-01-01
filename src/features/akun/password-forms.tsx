"use client";

import Link from "next/link";
import { useActionState, useState } from "react";
import { button } from "@/components/ui/button";
import { Field } from "@/components/ui/field";
import { requestPasswordReset, setNewPassword } from "./actions";

const alert = "rounded-kontrol bg-bahaya-muda px-4 py-3 text-bahaya";

export function ResetRequestForm() {
  const [state, submit, pending] = useActionState(requestPasswordReset, { email: "", sent: false, error: null });
  if (state.sent) {
    return (
      <div role="status" className="grid gap-4">
        <p>
          Kalau {state.email} terdaftar, tautan untuk membuat kata sandi baru sudah dikirim ke sana. Buka tautannya di browser ini.
        </p>
        <Link href="/masuk" className={button.secondary}>Kembali ke halaman masuk</Link>
      </div>
    );
  }
  return (
    <form action={submit} noValidate className="grid gap-5">
      {state.error && <p role="alert" className={alert}>{state.error}</p>}
      <Field label="Email" hint="Email yang dipakai saat mendaftar." name="email" type="email" autoComplete="email" required defaultValue={state.email} />
      <button type="submit" disabled={pending} className={button.primary}>{pending ? "Mengirim..." : "Kirim tautan"}</button>
    </form>
  );
}

export function NewPasswordForm() {
  const [state, submit, pending] = useActionState(setNewPassword, { error: null });
  const [shown, setShown] = useState(false);
  return (
    <form action={submit} noValidate className="grid gap-5">
      {state.error && <p role="alert" className={alert}>{state.error}</p>}
      <div>
        <Field label="Kata sandi baru" hint="Minimal 8 karakter." name="password" type={shown ? "text" : "password"} autoComplete="new-password" required />
        <label className="mt-1 inline-flex min-h-11 cursor-pointer items-center gap-2.5">
          <input type="checkbox" checked={shown} onChange={(event) => setShown(event.target.checked)} className="size-5 accent-ulin" />
          Tampilkan kata sandi
        </label>
      </div>
      <button type="submit" disabled={pending} className={button.primary}>{pending ? "Menyimpan..." : "Simpan kata sandi"}</button>
    </form>
  );
}
