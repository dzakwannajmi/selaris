"use client";

import { useSyncExternalStore } from "react";
import { createClient } from "@/lib/supabase/client";

/*
 * A signed-in visitor's favourites live in the database. A guest's live in this browser,
 * and move to the account the next time they sign in here.
 */
const KEY = "selaris:favorit";
const CHANGED = "selaris:favorit-berubah";
const NONE: string[] = [];
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

/** Undefined until the header has told us who is signed in; null for a guest. */
let account: string | null | undefined;
/** The account's favourites, or null while they are being read. */
let saved: string[] | null = null;

let lastRaw: string | null = null;
let lastIds: string[] = NONE;
/* Used when the browser refuses storage: favourites then last until the tab closes. */
let memory: string | null = null;

const announce = () => window.dispatchEvent(new Event(CHANGED));

function localIds(): string[] {
  let raw = memory;
  try {
    raw = localStorage.getItem(KEY) ?? memory;
  } catch {
    // Storage is blocked; the copy in memory is all there is.
  }
  if (raw !== lastRaw) {
    lastRaw = raw;
    try {
      const value: unknown = JSON.parse(raw ?? "[]");
      lastIds = Array.isArray(value) ? value.filter((id): id is string => typeof id === "string") : NONE;
    } catch {
      lastIds = NONE;
    }
  }
  return lastIds;
}

function writeLocal(ids: string[]) {
  memory = JSON.stringify(ids);
  try {
    localStorage.setItem(KEY, memory);
  } catch {
    // Storage is full or blocked; the copy in memory is still shown.
  }
}

/** Moves what was saved as a guest into the account. Products that are gone are left behind. */
async function adoptGuestFavorites(userId: string) {
  if (localIds().length === 0) return;
  // Anything that is not a product id would make the database refuse the whole lookup.
  const ids = localIds().filter((id) => UUID.test(id));
  const supabase = createClient();
  const known = await supabase.from("products").select("id").in("id", ids);
  if (known.error) return;
  const rows = known.data.map(({ id }) => ({ user_id: userId, product_id: id }));
  if (rows.length > 0) {
    const { error } = await supabase.from("favorites").upsert(rows, { ignoreDuplicates: true });
    if (error) return; // Kept in the browser, so the next visit tries again.
  }
  writeLocal(NONE);
}

async function load(userId: string) {
  await adoptGuestFavorites(userId);
  const { data, error } = await createClient().from("favorites").select("product_id").order("created_at", { ascending: false });
  if (account !== userId) return; // Signed out in the meantime.
  saved = error ? NONE : data.map((row) => row.product_id);
  announce();
}

/** Called by the header with whoever the server says is signed in. */
export function setFavoriteAccount(userId: string | null) {
  if (userId === account) return;
  account = userId;
  saved = null;
  if (userId) void load(userId);
  announce();
}

export function toggleFavorite(id: string) {
  const flip = (ids: string[]) => (ids.includes(id) ? ids.filter((item) => item !== id) : [id, ...ids]);

  if (!account) {
    writeLocal(flip(localIds()));
    return announce();
  }
  if (saved === null) return; // The list is still on its way; there is nothing to flip yet.
  const userId = account;
  const removing = saved.includes(id);
  saved = flip(saved);
  announce();

  const table = createClient().from("favorites");
  const request = removing
    ? table.delete().eq("user_id", userId).eq("product_id", id)
    : table.upsert({ user_id: userId, product_id: id }, { ignoreDuplicates: true });
  void request.then(({ error }) => {
    // Refused or unreachable: show what the database really holds.
    if (error && account === userId) void load(userId);
  });
}

/** Saves without ever removing, also while the account's list is still on its way. */
export function addFavorite(id: string) {
  if (!account) {
    if (!localIds().includes(id)) toggleFavorite(id);
    return;
  }
  if (saved === null) {
    const userId = account;
    void createClient()
      .from("favorites")
      .upsert({ user_id: userId, product_id: id }, { ignoreDuplicates: true })
      .then(() => load(userId));
  } else if (!saved.includes(id)) {
    toggleFavorite(id);
  }
}

function subscribe(listener: () => void) {
  window.addEventListener("storage", listener);
  window.addEventListener(CHANGED, listener);
  return () => {
    window.removeEventListener("storage", listener);
    window.removeEventListener(CHANGED, listener);
  };
}

const getIds = () => (account === undefined ? null : account ? saved : localIds());

/** Saved product ids, or null while they are not known yet. */
export function useFavorites(): string[] | null {
  return useSyncExternalStore<string[] | null>(subscribe, getIds, () => null);
}

export function useFavoriteAccount(): string | null | undefined {
  return useSyncExternalStore(subscribe, () => account, () => undefined);
}
