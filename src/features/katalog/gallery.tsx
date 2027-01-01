"use client";

import Image from "next/image";
import { useId, useState } from "react";
import { ZoomInIcon } from "@/components/icons";
import { CraftPattern, ProductIllustration } from "@/components/product-illustration";
import { PictureNote } from "@/components/product-image";
import { PhotoViewer } from "./photo-viewer";
import { SlideArrows } from "./slide-arrows";
import type { CategorySlug, ProductPhoto } from "./types";

/**
 * Sliding big picture with arrow buttons on it; the thumbnails below jump to a slide.
 * Clicking the picture opens it on the full screen.
 * Without photos it offers the drawing and a close-up of the craft.
 */
export function Gallery({
  name,
  category,
  photos,
  soldOut = false,
}: {
  name: string;
  category: CategorySlug;
  photos: ProductPhoto[];
  soldOut?: boolean;
}) {
  const [active, setActive] = useState(0);
  const [asked, setAsked] = useState(0);
  const views = photos.length > 0 ? photos.length : 2;
  const slides = Array.from({ length: views }, (_, index) => index);

  const picture = (index: number, sizes: string, fit: string, preload = false) => {
    if (photos.length > 0) {
      return <Image src={photos[index].url} alt={`${name}, gambar ${index + 1}`} fill sizes={sizes} preload={preload} className={fit} />;
    }
    return index === 0 ? <ProductIllustration name={name} category={category} /> : <CloseUp name={name} category={category} />;
  };

  const faded = soldOut ? "opacity-60 grayscale" : "";

  return (
    // On wide screens the picture shrinks with the window, so the thumbnails stay in view.
    <div className="mx-auto w-full md:max-w-[max(20rem,calc(100dvh-20rem))]">
      <div className="relative aspect-square overflow-hidden rounded-kartu bg-pil">
        <div
          className={`flex size-full transition-transform duration-200 motion-reduce:transition-none ${faded}`}
          style={{ transform: `translateX(-${active * 100}%)` }}
        >
          {slides.map((index) => (
            <div key={index} aria-hidden={index !== active} className="relative size-full shrink-0">
              {picture(index, "(min-width: 1024px) 600px, 100vw", "object-contain", index === 0)}
            </div>
          ))}
        </div>
        {soldOut && (
          <span className="absolute top-3 left-3 rounded-md bg-abu px-3 py-1 font-medium text-kapas">Habis</span>
        )}
        {photos.length === 0 && <PictureNote className="bottom-2" />}
        {photos.length > 0 && (
          <button type="button" onClick={() => setAsked(asked + 1)} className="absolute inset-0 cursor-zoom-in">
            <span className="absolute top-2 right-2 inline-flex min-h-11 items-center gap-1.5 rounded-full bg-kapas/90 px-3.5 font-medium">
              <ZoomInIcon className="size-6" /> Perbesar
            </span>
          </button>
        )}
        <SlideArrows active={active} count={views} onChange={setActive} />
        {views > 1 && (
          <p aria-live="polite" className="absolute right-2 bottom-2 rounded-full bg-tinta/75 px-3 py-0.5 text-kapas">
            <span aria-hidden="true">{active + 1}/{views}</span>
            <span className="sr-only">Gambar {active + 1} dari {views}</span>
          </p>
        )}
      </div>
      {views > 1 && (
        <ul className="mt-3 flex flex-wrap justify-center gap-2">
          {slides.map((index) => (
            <li key={index}>
              <button
                type="button"
                aria-pressed={index === active}
                onClick={() => setActive(index)}
                className={`relative block size-20 overflow-hidden rounded-kontrol border-2 bg-pil ${index === active ? "border-ulin" : "border-transparent"}`}
              >
                <span aria-hidden="true" className={`block size-full ${faded}`}>{picture(index, "80px", "object-cover")}</span>
                <span className="sr-only">Gambar {index + 1}</span>
              </button>
            </li>
          ))}
        </ul>
      )}
      {asked > 0 && <PhotoViewer name={name} photos={photos} active={active} onChange={setActive} asked={asked} />}
    </div>
  );
}

function CloseUp({ name, category }: { name: string; category: CategorySlug }) {
  const id = `d${useId().replace(/\W/g, "")}`;
  return (
    <svg className="size-full" aria-hidden="true" focusable="false">
      <defs><CraftPattern id={id} category={category} name={name} scale={2.2} /></defs>
      <rect width="100%" height="100%" fill={`url(#${id})`} />
    </svg>
  );
}
