"use client";

import Image from "next/image";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { CloseIcon, ZoomInIcon, ZoomOutIcon } from "@/components/icons";
import { fade } from "@/components/ui/fade-dialog";
import { SlideArrows } from "./slide-arrows";
import type { ProductPhoto } from "./types";

const ZOOM = 2.5;

/** Size of the enlarged picture, and the point in it (0 to 1) that goes to the middle of the screen. */
type Zoom = { width: number; height: number; x: number; y: number };

type PhotoViewerProps = {
  name: string;
  photos: ProductPhoto[];
  active: number;
  onChange: (index: number) => void;
  /** Goes up each time the viewer is asked for, which opens it again. */
  asked: number;
};

const between = (value: number) => Math.min(1, Math.max(0, value));

/** Shows a picture whole on the full screen. Clicking it enlarges that spot; scrolling moves around. */
export function PhotoViewer({ name, photos, active, onChange, asked }: PhotoViewerProps) {
  const dialog = useRef<HTMLDialogElement>(null);
  const frame = useRef<HTMLDivElement>(null);
  const [zoom, setZoom] = useState<Zoom | null>(null);
  const photo = photos[active];

  useEffect(() => {
    dialog.current?.showModal();
  }, [asked]);

  useLayoutEffect(() => {
    const box = frame.current;
    if (!zoom || !box) return;
    box.scrollLeft = zoom.x * zoom.width - box.clientWidth / 2;
    box.scrollTop = zoom.y * zoom.height - box.clientHeight / 2;
  }, [zoom]);

  /** Without a point it enlarges the middle. */
  function toggleZoom(point?: { clientX: number; clientY: number }) {
    const box = frame.current;
    const image = box?.querySelector("img");
    if (zoom || !box || !image?.naturalWidth) return setZoom(null);

    const ratio = image.naturalWidth / image.naturalHeight;
    const width = Math.min(box.clientWidth, box.clientHeight * ratio);
    const height = width / ratio;
    const { left, top } = box.getBoundingClientRect();
    setZoom({
      width: width * ZOOM,
      height: height * ZOOM,
      x: point ? between((point.clientX - left - (box.clientWidth - width) / 2) / width) : 0.5,
      y: point ? between((point.clientY - top - (box.clientHeight - height) / 2) / height) : 0.5,
    });
  }

  return (
    <dialog
      ref={dialog}
      aria-label={`Gambar ${name}`}
      onClose={() => setZoom(null)}
      className={`m-0 h-dvh max-h-none w-screen max-w-none bg-kapas p-0 text-tinta ${fade}`}
    >
      <div className="flex h-full flex-col">
        <div className="flex items-center gap-x-4 border-b border-garis-halus py-1.5 pr-2 pl-4">
          <p aria-live="polite" className="flex-1 leading-tight">
            {active + 1} dari {photos.length}
          </p>
          <button type="button" onClick={() => toggleZoom()} className="inline-flex min-h-11 items-center gap-1.5 rounded-full px-3 font-medium hover:bg-pil">
            {zoom ? <ZoomOutIcon className="size-6" /> : <ZoomInIcon className="size-6" />}
            {zoom ? "Perkecil" : "Perbesar"}
          </button>
          <form method="dialog">
            <button className="inline-flex min-h-11 items-center gap-1.5 rounded-full px-3 font-medium hover:bg-pil">
              <CloseIcon className="size-6" /> Tutup
            </button>
          </form>
        </div>
        <div className="relative min-h-0 flex-1">
          {/* Focusable so that keyboard users can scroll the enlarged picture. */}
          <div ref={frame} tabIndex={0} role="group" aria-label="Gambar" className="size-full overflow-auto bg-pil">
            <div
              onClick={toggleZoom}
              className={`relative ${zoom ? "mx-auto cursor-zoom-out" : "size-full cursor-zoom-in"}`}
              style={zoom ? { width: zoom.width, height: zoom.height } : undefined}
            >
              <Image
                key={photo.url}
                src={photo.url}
                alt={`${name}, gambar ${active + 1}`}
                fill
                sizes={zoom ? `${Math.round(zoom.width)}px` : "100vw"}
                className="object-contain"
              />
            </div>
          </div>
          <SlideArrows
            active={active}
            count={photos.length}
            onChange={(index) => {
              setZoom(null);
              onChange(index);
            }}
          />
        </div>
      </div>
    </dialog>
  );
}
