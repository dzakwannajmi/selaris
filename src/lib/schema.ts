import { z } from "zod";

/** Pieces used by more than one form. */
export const phone = z
  .string()
  .trim()
  .regex(/^\+?[0-9][0-9 -]{7,17}$/, "Tulis nomor telepon yang bisa dihubungi, misalnya 0812 3456 7890.");

export const optionalText = (max: number) =>
  z.string().trim().max(max, `Paling panjang ${max} huruf.`).default("");

export const idSchema = z.object({ id: z.uuid() });
