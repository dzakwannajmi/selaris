import type { ZodError } from "zod";

/** What a form action sends back. `values` puts typed text back after an error. */
export interface FormState {
  values: Record<string, string>;
  errors: Record<string, string>;
  message: string | null;
  done: boolean;
}

export const EMPTY_STATE: FormState = { values: {}, errors: {}, message: null, done: false };

export function typedValues(formData: FormData): Record<string, string> {
  const values: Record<string, string> = {};
  for (const [name, value] of formData) if (typeof value === "string") values[name] = value.slice(0, 2000);
  return values;
}

export function failed(message: string, values: Record<string, string> = {}): FormState {
  return { values, errors: {}, message, done: false };
}

export function invalid(error: ZodError, values: Record<string, string> = {}): FormState {
  const errors: Record<string, string> = {};
  for (const issue of error.issues) errors[issue.path.join(".")] ??= issue.message;
  return { values, errors, message: null, done: false };
}

export const succeeded = (): FormState => ({ ...EMPTY_STATE, done: true });
