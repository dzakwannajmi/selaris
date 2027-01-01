import { createClient } from "./supabase/client";

/** Its message is written for the person choosing the picture. */
export class PictureError extends Error {}

export const PICTURE_TYPES = "image/jpeg,image/png,image/webp";
const LONGEST_SIDE = 1600;
const LARGEST_FILE = 2 * 1024 * 1024; // The buckets refuse anything over this.

/** Shrinks a chosen photo, so it uploads quickly on a phone. Refuses anything that is not a picture. */
export async function shrinkPicture(file: File): Promise<Blob> {
  if (!PICTURE_TYPES.split(",").includes(file.type)) throw new PictureError("Pilih foto JPG, PNG, atau WebP.");
  const picture = await createImageBitmap(file).catch(() => {
    throw new PictureError("Foto ini tidak bisa dibuka. Coba foto lain.");
  });
  const scale = Math.min(1, LONGEST_SIDE / Math.max(picture.width, picture.height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(picture.width * scale);
  canvas.height = Math.round(picture.height * scale);
  const context = canvas.getContext("2d");
  if (!context) throw new PictureError("Browser ini tidak bisa mengolah foto. Coba browser lain.");
  context.drawImage(picture, 0, 0, canvas.width, canvas.height);
  picture.close();
  return canvasPicture(canvas);
}

/** WebP where the browser can write it; Safari gets JPEG. */
export async function canvasPicture(canvas: HTMLCanvasElement): Promise<Blob> {
  const write = (type: string) => new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, type, 0.82));
  let result = await write("image/webp");
  if (result?.type !== "image/webp") result = await write("image/jpeg");
  if (!result) throw new PictureError("Foto ini tidak bisa diolah. Coba foto lain.");
  if (result.size > LARGEST_FILE) throw new PictureError("Foto terlalu besar. Pilih foto di bawah 2 MB.");
  return result;
}

/** Returns the path to store in the database. The access rules decide which folder is allowed. */
export async function uploadPicture(bucket: "product-images" | "payment-proofs", folder: string, picture: Blob): Promise<string> {
  // crypto.randomUUID does not exist on plain http, which is how phones on the same Wi-Fi open the site.
  const name = Array.from(crypto.getRandomValues(new Uint8Array(16)), (byte) => byte.toString(16).padStart(2, "0")).join("");
  const path = `${folder}/${name}.${picture.type === "image/webp" ? "webp" : "jpg"}`;
  const { error } = await createClient().storage.from(bucket).upload(path, picture, { contentType: picture.type, cacheControl: "31536000" });
  if (error) throw new PictureError("Foto gagal diunggah. Periksa koneksi, lalu coba lagi.");
  return path;
}

export async function removePictures(paths: string[]) {
  if (paths.length > 0) await createClient().storage.from("product-images").remove(paths);
}
