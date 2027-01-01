"use client";

import Link from "next/link";
import { CountBadge } from "@/components/count-badge";
import { HeartIcon } from "@/components/icons";
import { useFavorites } from "./store";

/** Header entry to the favourites page, with the number of saved products. */
export function FavoriteLink() {
  const count = useFavorites()?.length ?? 0;
  return (
    <Link href="/favorit" title="Favorit" className="relative grid size-12 place-items-center rounded-full hover:bg-current/10">
      <HeartIcon className="size-7" />
      <span className="sr-only">Favorit{count > 0 ? `, ${count} produk` : ""}</span>
      <CountBadge count={count} />
    </Link>
  );
}
