import { supabaseEnv } from "./env";

/** Address of a picture in the public product bucket. */
export function photoUrl(path: string): string {
  return `${supabaseEnv().url}/storage/v1/object/public/product-images/${path}`;
}

/** Photo of the first row: queries sort the main picture first. */
export function firstPhoto(images: { image_path: string }[] | undefined): string | null {
  const first = images?.at(0);
  return first ? photoUrl(first.image_path) : null;
}
