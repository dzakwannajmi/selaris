"use client";

import { HeartFilledIcon, HeartIcon } from "@/components/icons";
import { toggleFavorite, useFavorites } from "./store";

export function FavoriteButton({ id, name, className = "" }: { id: string; name: string; className?: string }) {
  const saved = useFavorites()?.includes(id) ?? false;
  const Icon = saved ? HeartFilledIcon : HeartIcon;
  return (
    <button
      type="button"
      aria-pressed={saved}
      title={saved ? "Hapus dari favorit" : "Tambah ke favorit"}
      onClick={() => toggleFavorite(id)}
      className={`grid place-items-center ${className}`}
    >
      <Icon className={`size-6 ${saved ? "text-bahaya" : "text-ulin"}`} />
      <span className="sr-only">Favorit: {name}</span>
    </button>
  );
}
