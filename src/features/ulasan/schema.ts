import { z } from "zod";
import { optionalText } from "@/lib/schema";

export const COMMENT_MAX = 500;

const pickStars = "Pilih jumlah bintang.";

export const reviewSchema = z.object({
  /** Id of the ordered item. The product is looked up from it, never taken from the form. */
  item: z.uuid(),
  rating: z.coerce.number(pickStars).int(pickStars).min(1, pickStars).max(5, pickStars),
  // Forms send line breaks as two characters, while the box counts them as one.
  comment: z.preprocess((value) => (typeof value === "string" ? value.replaceAll("\r\n", "\n") : value), optionalText(COMMENT_MAX)),
});
