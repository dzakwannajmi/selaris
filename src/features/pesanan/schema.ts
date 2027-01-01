import { z } from "zod";
import { optionalText } from "@/lib/schema";
import { CHANNEL_IDS } from "./payment";

export const checkoutSchema = z.object({
  /** Id of a saved address. */
  address: z.uuid("Pilih alamat pengiriman."),
  channel: z.enum(CHANNEL_IDS, "Pilih metode pembayaran."),
  notes: optionalText(300),
  expectedTotal: z.coerce.number().nonnegative(),
});

export const proofSchema = z.object({ id: z.uuid(), path: z.string().min(1).max(200) });

const reason = z.string().trim().min(5, "Tulis alasannya, minimal 5 huruf.").max(300, "Alasan paling panjang 300 huruf.");

export const sellerActionSchema = z.discriminatedUnion("action", [
  z.object({ action: z.literal("konfirmasi"), id: z.uuid() }),
  z.object({ action: z.literal("tolak_bukti"), id: z.uuid(), reason }),
  z.object({
    action: z.literal("kirim"),
    id: z.uuid(),
    tracking: z.string().trim().min(3, "Isi nomor resi.").max(50, "Nomor resi paling panjang 50 huruf."),
  }),
  z.object({ action: z.literal("selesaikan"), id: z.uuid() }),
  z.object({ action: z.literal("batalkan"), id: z.uuid(), reason }),
]);

/** Details the checkout function sends along when something in the cart cannot be bought. */
export const shortageSchema = z.array(z.object({ name: z.string(), size: z.string(), available: z.number() }));
