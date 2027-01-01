"use client";

import { useEffect } from "react";
import { setFavoriteAccount } from "./store";

/** Tells the favourites who is signed in. Sits in the header, which knows. */
export function FavoriteAccount({ userId }: { userId: string | null }) {
  useEffect(() => setFavoriteAccount(userId), [userId]);
  return null;
}
