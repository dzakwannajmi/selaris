import { z } from "zod";

const email = z.string().trim().toLowerCase().pipe(z.email("Tulis email yang lengkap, misalnya nama@contoh.com."));

export const signInSchema = z.object({
  email,
  password: z.string().min(1, "Isi kata sandi."),
});

const newPassword = z.string().min(8, "Kata sandi minimal 8 karakter.").max(72, "Kata sandi paling panjang 72 karakter.");

export const resetRequestSchema = z.object({ email });
export const newPasswordSchema = z.object({ password: newPassword });

export const signUpSchema = z.object({
  name: z.string().trim().min(1, "Isi nama lengkap.").max(100, "Nama paling panjang 100 huruf."),
  email,
  // The sign-in service refuses anything over 72 characters.
  password: newPassword,
});

export interface ResetFormState {
  email: string;
  sent: boolean;
  error: string | null;
}

export interface AccountFormState {
  /** Typed values to put back after an error. The password is never sent back. */
  values: { name: string; email: string };
  fieldErrors: { name?: string; email?: string; password?: string };
  message: string | null;
}

export const EMPTY_FORM: AccountFormState = { values: { name: "", email: "" }, fieldErrors: {}, message: null };
