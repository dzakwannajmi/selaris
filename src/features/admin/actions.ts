"use server";

import { requireRole } from "@/features/akun/session";
import { expireCatalog } from "@/features/katalog/expire";
import { databaseMessage } from "@/lib/errors";
import { failed, invalid, succeeded, typedValues, type FormState } from "@/lib/form";
import { createSessionClient } from "@/lib/supabase/server";
import { categorySchema, moderateProductSchema, moderateStoreSchema, reviewVisibilitySchema, toSlug, userActiveSchema } from "./schema";

export async function moderateStore(_previous: FormState, formData: FormData): Promise<FormState> {
  await requireRole("admin", "/admin/toko");
  const values = typedValues(formData);
  const input = moderateStoreSchema.safeParse(values);
  if (!input.success) return invalid(input.error, values);
  const supabase = await createSessionClient();
  const { error } = await supabase.rpc("moderate_store", {
    p_store_id: input.data.id,
    p_decision: input.data.decision,
    p_reason: "reason" in input.data ? input.data.reason : undefined,
  });
  if (error) return failed(databaseMessage(error), values);
  // The products of the store appear in the catalog, or leave it.
  expireCatalog();
  return succeeded();
}

export async function moderateProduct(_previous: FormState, formData: FormData): Promise<FormState> {
  await requireRole("admin", "/admin/produk");
  const values = typedValues(formData);
  const input = moderateProductSchema.safeParse(values);
  if (!input.success) return invalid(input.error, values);
  const supabase = await createSessionClient();
  const { error } = await supabase.rpc("moderate_product", {
    p_product_id: input.data.id,
    p_blocked: input.data.decision === "blokir",
    p_reason: "reason" in input.data ? input.data.reason : undefined,
  });
  if (error) return failed(databaseMessage(error), values);
  expireCatalog();
  return succeeded();
}

export async function setReviewHidden(_previous: FormState, formData: FormData): Promise<FormState> {
  await requireRole("admin", "/admin/ulasan");
  const input = reviewVisibilitySchema.safeParse(typedValues(formData));
  if (!input.success) return failed("Ulasan tidak dikenali. Muat ulang halaman.");
  const supabase = await createSessionClient();
  // An update the access rules refuse changes nothing and reports no error, so ask for the changed row.
  const { data, error } = await supabase.from("reviews").update({ is_hidden: input.data.hidden }).eq("id", input.data.id).select("id");
  if (error) return failed(databaseMessage(error));
  if (data.length === 0) return failed("Ulasan ini tidak bisa diubah. Muat ulang halaman.");
  // The store rating is counted again, and the catalog shows that.
  expireCatalog();
  return succeeded();
}

export async function setUserActive(_previous: FormState, formData: FormData): Promise<FormState> {
  await requireRole("admin", "/admin/pengguna");
  const input = userActiveSchema.safeParse(typedValues(formData));
  if (!input.success) return failed("Akun tidak dikenali. Muat ulang halaman.");
  const supabase = await createSessionClient();
  const { error } = await supabase.rpc("set_user_active", { p_user_id: input.data.id, p_active: input.data.active });
  if (error) return failed(databaseMessage(error));
  // Switching an owner off suspends their store, which takes its products out of the catalog.
  expireCatalog();
  return succeeded();
}

export async function saveCategory(_previous: FormState, formData: FormData): Promise<FormState> {
  await requireRole("admin", "/admin/kategori");
  const values = typedValues(formData);
  const input = categorySchema.safeParse(values);
  if (!input.success) return invalid(input.error, values);
  const { id, name, description } = input.data;

  const supabase = await createSessionClient();
  const { data, error } = id === undefined
    ? await supabase.from("categories").insert({ name, slug: toSlug(name), description }).select("id")
    : await supabase.from("categories").update({ name, description }).eq("id", id).select("id");
  if (error?.code === "23505") return { values, errors: { name: "Nama kategori sudah dipakai." }, message: null, done: false };
  if (error) return failed(databaseMessage(error), values);
  if (data.length === 0) return failed("Kategori ini tidak bisa diubah. Muat ulang halaman.", values);
  expireCatalog();
  return succeeded();
}
