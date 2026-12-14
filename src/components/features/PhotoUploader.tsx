"use client";

import { useId, useRef, useState } from "react";
import { AlertCircle, ImagePlus, Loader2, X } from "lucide-react";
import { FOTO_MIME, MAX_FOTO } from "@/lib/validation/laporan";

export type Photo = { id: string; file: File; url: string };

const MAX_SISI = 1600;
/** Batas hasil kompresi per foto: 3 x 1,4 MB + field teks tetap di bawah 4,5 MB (batas body Vercel). */
const MAX_HASIL_BYTES = 1.4 * 1024 * 1024;
/** Batas file mentah dari kamera sebelum dikompresi; server tetap membatasi 5 MB setelah kompresi. */
const MAX_MENTAH_BYTES = 25 * 1024 * 1024;

/**
 * Perkecil di browser sebelum unggah agar 3 foto muat di batas body request Vercel (4,5 MB).
 * Server tetap memvalidasi ulang dan re-encode dengan sharp.
 */
async function compress(file: File): Promise<File> {
  const bitmap = await createImageBitmap(file, { imageOrientation: "from-image" });
  const scale = Math.min(1, MAX_SISI / bitmap.width);
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(bitmap.width * scale);
  canvas.height = Math.round(bitmap.height * scale);
  canvas.getContext("2d")!.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  bitmap.close();
  const toBlob = (type: string, quality: number) =>
    new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, type, quality));
  const encode = async (quality: number) => {
    // Browser lama yang tidak bisa encode WebP mengembalikan PNG; pakai JPEG agar tetap kecil.
    const webp = await toBlob("image/webp", quality);
    return webp?.type === "image/webp" ? webp : toBlob("image/jpeg", quality);
  };
  let blob = await encode(0.82);
  if (blob && blob.size > MAX_HASIL_BYTES) blob = await encode(0.6);
  if (!blob) throw new Error("encode gagal");
  if (blob.size > MAX_HASIL_BYTES) throw new TerlaluBesar();
  const ext = blob.type === "image/webp" ? "webp" : "jpg";
  return new File([blob], `${file.name.replace(/\.[^.]+$/, "")}.${ext}`, { type: blob.type });
}

class TerlaluBesar extends Error {}

/** Pemilik state `photos` bertanggung jawab me-revoke object URL saat selesai. */
export function PhotoUploader({
  photos,
  onChange,
  error,
  label = "Foto kondisi fasilitas",
}: {
  photos: Photo[];
  onChange: (next: Photo[]) => void;
  error?: string;
  label?: string;
}) {
  const inputId = useId();
  const inputRef = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);
  const [localError, setLocalError] = useState<string | null>(null);

  async function onSelect(list: FileList | null) {
    if (!list?.length) return;
    setLocalError(null);
    const slot = MAX_FOTO - photos.length;
    const picked = Array.from(list).slice(0, slot);
    const masalah: string[] = [];
    if (list.length > slot) masalah.push(`Maksimal ${MAX_FOTO} foto.`);

    setBusy(true);
    const added: Photo[] = [];
    for (const file of picked) {
      if (!(FOTO_MIME as readonly string[]).includes(file.type)) {
        masalah.push(`"${file.name}" bukan JPG, PNG, atau WebP.`);
        continue;
      }
      if (file.size > MAX_MENTAH_BYTES) {
        masalah.push(`"${file.name}" terlalu besar.`);
        continue;
      }
      try {
        const small = await compress(file);
        added.push({ id: crypto.randomUUID(), file: small, url: URL.createObjectURL(small) });
      } catch (e) {
        masalah.push(
          e instanceof TerlaluBesar
            ? `"${file.name}" masih terlalu besar setelah diperkecil. Coba foto lain.`
            : `"${file.name}" tidak dapat dibaca.`,
        );
      }
    }
    setBusy(false);
    if (masalah.length) setLocalError(masalah.join(" "));
    if (added.length) onChange([...photos, ...added]);
    if (inputRef.current) inputRef.current.value = "";
  }

  function remove(id: string) {
    const target = photos.find((p) => p.id === id);
    if (target) URL.revokeObjectURL(target.url);
    onChange(photos.filter((p) => p.id !== id));
  }

  const shownError = localError ?? error;

  return (
    <div>
      <div className="flex items-baseline justify-between gap-2">
        <label htmlFor={inputId} className="text-sm font-medium text-ink">
          {label}
        </label>
        <span className="text-xs tabular-nums text-ink-muted">
          {photos.length}/{MAX_FOTO} foto
        </span>
      </div>
      <p className="mt-0.5 text-xs text-ink-muted">JPG, PNG, atau WebP. Foto diperkecil otomatis sebelum diunggah. Data lokasi di foto dihapus otomatis.</p>

      <ul className="mt-3 grid grid-cols-3 gap-2 sm:gap-3">
        {photos.map((p, i) => (
          <li key={p.id} className="relative aspect-square overflow-hidden rounded-btn border border-line bg-surface-subtle">
            {/* eslint-disable-next-line @next/next/no-img-element -- pratinjau blob lokal */}
            <img src={p.url} alt={`Pratinjau foto ${i + 1}`} className="h-full w-full object-cover" />
            <button
              type="button"
              onClick={() => remove(p.id)}
              aria-label={`Hapus foto ${i + 1}`}
              className="absolute right-1 top-1 inline-flex h-11 w-11 items-center justify-center"
            >
              <span className="flex h-7 w-7 items-center justify-center rounded-full bg-ink/70 text-white">
                <X className="h-4 w-4" strokeWidth={1.75} aria-hidden />
              </span>
            </button>
          </li>
        ))}
        {photos.length < MAX_FOTO && (
          <li className="aspect-square">
            <label
              htmlFor={inputId}
              className={`flex h-full w-full cursor-pointer flex-col items-center justify-center gap-1 rounded-btn border border-dashed text-center text-xs font-medium text-primary hover:bg-primary-soft focus-within:ring-2 focus-within:ring-primary ${
                shownError ? "border-danger" : "border-line-strong"
              }`}
            >
              {busy ? (
                <Loader2 className="h-6 w-6 animate-spin" strokeWidth={1.75} aria-hidden />
              ) : (
                <ImagePlus className="h-6 w-6" strokeWidth={1.75} aria-hidden />
              )}
              {busy ? "Memproses…" : "Tambah foto"}
              <input
                ref={inputRef}
                id={inputId}
                type="file"
                accept={FOTO_MIME.join(",")}
                multiple
                disabled={busy}
                onChange={(e) => onSelect(e.target.files)}
                aria-invalid={shownError ? true : undefined}
                aria-describedby={shownError ? `${inputId}-error` : undefined}
                className="sr-only"
              />
            </label>
          </li>
        )}
      </ul>

      {shownError && (
        <p id={`${inputId}-error`} role="alert" className="mt-2 flex items-start gap-1.5 text-sm text-danger-ink">
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" strokeWidth={1.75} aria-hidden />
          {shownError}
        </p>
      )}
    </div>
  );
}
