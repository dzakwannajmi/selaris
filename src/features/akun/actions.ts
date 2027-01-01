"use server";

import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { z } from "zod";
import { authMessage } from "@/lib/errors";
import { createSessionClient } from "@/lib/supabase/server";
import { returnPath } from "./return-path";
import { requireUser } from "./session";
import { newPasswordSchema, resetRequestSchema, signInSchema, signUpSchema, type AccountFormState, type ResetFormState } from "./schema";

function typed(formData: FormData): AccountFormState["values"] {
  const text = (name: string) => String(formData.get(name) ?? "").slice(0, 200);
  return { name: text("name"), email: text("email") };
}

function invalid(error: z.ZodError, values: AccountFormState["values"]): AccountFormState {
  const fieldErrors: Record<string, string> = {};
  for (const issue of error.issues) fieldErrors[String(issue.path[0])] ??= issue.message;
  return { values, fieldErrors, message: null };
}

export async function signIn(_previous: AccountFormState, formData: FormData): Promise<AccountFormState> {
  const values = typed(formData);
  const input = signInSchema.safeParse(Object.fromEntries(formData));
  if (!input.success) return invalid(input.error, values);

  const supabase = await createSessionClient();
  const { error } = await supabase.auth.signInWithPassword(input.data);
  if (error) return { values, fieldErrors: {}, message: authMessage(error.code) };
  redirect(returnPath(formData.get("dari")));
}

export async function signUp(_previous: AccountFormState, formData: FormData): Promise<AccountFormState> {
  const values = typed(formData);
  const input = signUpSchema.safeParse(Object.fromEntries(formData));
  if (!input.success) return invalid(input.error, values);

  const { name, email, password } = input.data;
  const supabase = await createSessionClient();
  // A database trigger copies the name to the profile and always gives the buyer role.
  const { data, error } = await supabase.auth.signUp({ email, password, options: { data: { full_name: name } } });
  if (error) return { values, fieldErrors: {}, message: authMessage(error.code) };
  // Only happens when email confirmation is switched on in Supabase.
  if (!data.session) return { values, fieldErrors: {}, message: authMessage("email_not_confirmed") };
  redirect(returnPath(formData.get("dari")));
}

const TOO_MANY = ["over_email_send_rate_limit", "over_request_rate_limit"];

/**
 * Supabase answers "sent" for an unknown email too, so the form does not tell who has an account. That holds once
 * the project sends through its own mail server; the built-in sender refuses addresses outside the team.
 */
export async function requestPasswordReset(_previous: ResetFormState, formData: FormData): Promise<ResetFormState> {
  const email = String(formData.get("email") ?? "").slice(0, 200);
  const input = resetRequestSchema.safeParse({ email });
  if (!input.success) return { email, sent: false, error: input.error.issues[0].message };

  // The address of this website, as the browser sees it. Supabase only accepts addresses on its own list.
  const origin = (await headers()).get("origin");
  const supabase = await createSessionClient();
  const { error } = await supabase.auth.resetPasswordForEmail(input.data.email, { redirectTo: `${origin}/auth/sandi` });
  if (!error) return { email, sent: true, error: null };
  console.error("Password reset email failed:", error.code ?? error.message);
  return {
    email,
    sent: false,
    error: TOO_MANY.includes(error.code ?? "") ? authMessage("over_request_rate_limit") : "Email belum bisa dikirim. Coba lagi nanti.",
  };
}

/** The link in the email has already signed the visitor in (app/auth/sandi). */
export async function setNewPassword(_previous: { error: string | null }, formData: FormData): Promise<{ error: string | null }> {
  await requireUser("/atur-sandi");
  const input = newPasswordSchema.safeParse(Object.fromEntries(formData));
  if (!input.success) return { error: input.error.issues[0].message };
  const supabase = await createSessionClient();
  const { error } = await supabase.auth.updateUser({ password: input.data.password });
  if (error) return { error: authMessage(error.code) };
  redirect("/");
}

/** Signs out this browser only; other devices stay signed in. */
export async function signOut() {
  const supabase = await createSessionClient();
  await supabase.auth.signOut({ scope: "local" });
  redirect("/");
}
