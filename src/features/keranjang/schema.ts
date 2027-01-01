import { z } from "zod";

const quantity = z.number().int().min(1).max(999);

export const addSchema = z.object({ productId: z.uuid(), size: z.string().max(20), quantity });
export const quantitySchema = z.object({ id: z.uuid(), quantity });
export const sizeSchema = z.object({ id: z.uuid(), size: z.string().min(1).max(20) });
export const selectSchema = z.object({ ids: z.array(z.uuid()).min(1).max(200), selected: z.boolean() });

export type AddInput = z.input<typeof addSchema>;
export type ActionResult = { error: string | null };
