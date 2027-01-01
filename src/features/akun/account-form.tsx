"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Suspense, useActionState, useEffect, useRef, useState } from "react";
import { button } from "@/components/ui/button";
import { Field } from "@/components/ui/field";
import { signIn, signUp } from "./actions";
import { accountHref } from "./return-path";
import { EMPTY_FORM } from "./schema";

const FORMS = {
  masuk: { action: signIn, submit: "Masuk", busy: "Sedang masuk...", question: "Belum punya akun?", other: "/daftar", otherLabel: "Daftar" },
  daftar: { action: signUp, submit: "Daftar", busy: "Membuat akun...", question: "Sudah punya akun?", other: "/masuk", otherLabel: "Masuk" },
} as const;

export function AccountForm({ mode }: { mode: keyof typeof FORMS }) {
  const { action, submit, busy, question, other, otherLabel } = FORMS[mode];
  const signingUp = mode === "daftar";
  const [state, submitForm, pending] = useActionState(action, EMPTY_FORM);
  const [showPassword, setShowPassword] = useState(false);
  const form = useRef<HTMLFormElement>(null);

  // After a refused attempt, go to the first thing that needs attention.
  useEffect(() => {
    form.current?.querySelector<HTMLElement>("[role=alert], [aria-invalid=true]")?.focus();
  }, [state]);

  return (
    <>
      <form ref={form} action={submitForm} noValidate className="grid gap-5">
        {state.message && (
          <p role="alert" tabIndex={-1} className="rounded-kontrol bg-bahaya-muda px-4 py-3 text-bahaya">{state.message}</p>
        )}
        {signingUp && (
          <Field label="Nama lengkap" name="name" autoComplete="name" required maxLength={100} defaultValue={state.values.name} error={state.fieldErrors.name} />
        )}
        <Field label="Email" name="email" type="email" autoComplete="email" required defaultValue={state.values.email} error={state.fieldErrors.email} />
        <div>
          <Field
            label="Kata sandi"
            hint={signingUp ? "Minimal 8 karakter." : undefined}
            name="password"
            type={showPassword ? "text" : "password"}
            autoComplete={signingUp ? "new-password" : "current-password"}
            required
            error={state.fieldErrors.password}
          />
          <label className="mt-1 inline-flex min-h-11 cursor-pointer items-center gap-2.5">
            <input type="checkbox" checked={showPassword} onChange={(event) => setShowPassword(event.target.checked)} className="size-5 accent-ulin" />
            Tampilkan kata sandi
          </label>
        </div>
        {!signingUp && (
          <Link href="/lupa-sandi" className="-mt-3 inline-flex min-h-11 items-center justify-self-start font-medium underline underline-offset-4">
            Lupa kata sandi?
          </Link>
        )}
        <Suspense fallback={null}><CameFrom /></Suspense>
        <button type="submit" disabled={pending} className={button.primary}>{pending ? busy : submit}</button>
      </form>
      <p className="mt-6 text-center">
        {question}{" "}
        <Suspense fallback={<OtherLink href={other} label={otherLabel} />}>
          <OtherLinkWithOrigin page={other} label={otherLabel} />
        </Suspense>
      </p>
    </>
  );
}

const useCameFrom = () => useSearchParams().get("dari");

/** Only a hint for the action, which checks the address again. */
function CameFrom() {
  const from = useCameFrom();
  return from && <input type="hidden" name="dari" value={from} />;
}

function OtherLinkWithOrigin({ page, label }: { page: "/masuk" | "/daftar"; label: string }) {
  return <OtherLink href={accountHref(page, useCameFrom())} label={label} />;
}

function OtherLink({ href, label }: { href: string; label: string }) {
  return <Link href={href} className="inline-flex min-h-11 items-center font-medium underline underline-offset-4">{label}</Link>;
}
