"use client";

/* eslint-disable @next/next/no-img-element -- previews of files that are still on the visitor's device */
import { useState } from "react";
import { CameraIcon, DeleteIcon, UploadIcon } from "@/components/icons";
import { button } from "@/components/ui/button";
import { PICTURE_TYPES, PictureError, shrinkPicture } from "@/lib/upload";
import { MAX_PHOTOS } from "./schema";

/** `path` is empty until the picture is in storage. */
export type DraftPhoto = { url: string; path: string; file: Blob | null };

type PhotoPickerProps = { photos: DraftPhoto[]; error?: string; onChange: (photos: DraftPhoto[]) => void };

export function PhotoPicker({ photos, error, onChange }: PhotoPickerProps) {
  const [busy, setBusy] = useState(false);
  const [problem, setProblem] = useState<string | null>(null);
  const message = problem ?? error;

  async function add(files: File[]) {
    setBusy(true);
    setProblem(files.length > MAX_PHOTOS - photos.length ? `Paling banyak ${MAX_PHOTOS} foto. Sisanya tidak ditambahkan.` : null);
    const added: DraftPhoto[] = [];
    for (const file of files.slice(0, MAX_PHOTOS - photos.length)) {
      try {
        const small = await shrinkPicture(file);
        added.push({ url: URL.createObjectURL(small), path: "", file: small });
      } catch (reason) {
        setProblem(reason instanceof PictureError ? reason.message : "Foto ini tidak bisa dibuka. Coba foto lain.");
      }
    }
    onChange([...photos, ...added]);
    setBusy(false);
  }

  const picker = (label: string, icon: React.ReactNode, camera: boolean) => (
    <label className={`${button.secondary} cursor-pointer has-disabled:cursor-not-allowed has-disabled:opacity-60 has-focus-visible:outline-3 has-focus-visible:outline-offset-2 has-focus-visible:outline-ulin`}>
      {icon} {label}
      <input
        type="file"
        accept={PICTURE_TYPES}
        multiple={!camera}
        capture={camera ? "environment" : undefined}
        disabled={busy || photos.length >= MAX_PHOTOS}
        className="sr-only"
        onChange={(event) => {
          const files = [...(event.target.files ?? [])];
          event.target.value = "";
          if (files.length > 0) void add(files);
        }}
      />
    </label>
  );

  return (
    <div>
      <p className="text-abu">Foto pertama tampil di katalog. Foto di tempat terang, latar polos. Paling banyak {MAX_PHOTOS} foto.</p>
      <div className="mt-4 flex flex-wrap gap-3">
        {picker("Ambil foto", <CameraIcon />, true)}
        {picker("Pilih dari galeri", <UploadIcon />, false)}
      </div>
      <p role="status" className="mt-2 text-abu">{busy && "Mengolah foto..."}</p>
      {message && <p role="alert" tabIndex={-1} className="text-bahaya">{message}</p>}
      {photos.length > 0 && (
        <ul className="mt-4 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
          {photos.map((photo, index) => (
            <li key={photo.url}>
              <img src={photo.url} alt={`Foto ${index + 1}`} className="aspect-square w-full rounded-kontrol bg-pil object-cover" />
              <div className="mt-1 flex flex-wrap items-center justify-between gap-x-3">
                {index === 0 ? (
                  <span className="inline-flex min-h-11 items-center font-medium">Foto utama</span>
                ) : (
                  <button
                    type="button"
                    onClick={() => onChange([photo, ...photos.filter((other) => other !== photo)])}
                    className="inline-flex min-h-11 items-center underline underline-offset-4"
                  >
                    Jadikan utama
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => onChange(photos.filter((other) => other !== photo))}
                  className="inline-flex min-h-11 items-center gap-1 text-abu hover:text-bahaya"
                >
                  <DeleteIcon /> Hapus<span className="sr-only"> foto {index + 1}</span>
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
