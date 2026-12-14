import { z } from "zod";

// Batas kasar wilayah Indonesia (PRD 8.2: koordinat harus di Indonesia).
export const INDONESIA_BOUNDS = { minLat: -11.2, maxLat: 6.3, minLng: 94.7, maxLng: 141.1 } as const;

export const MAX_FOTO = 3;
export const MAX_FOTO_BYTES = 5 * 1024 * 1024;
export const FOTO_MIME = ["image/jpeg", "image/png", "image/webp"] as const;

const lat = z.coerce
  .number({ error: "Titik lokasi wajib dipilih." })
  .min(INDONESIA_BOUNDS.minLat, "Lokasi harus berada di wilayah Indonesia.")
  .max(INDONESIA_BOUNDS.maxLat, "Lokasi harus berada di wilayah Indonesia.");
const lng = z.coerce
  .number({ error: "Titik lokasi wajib dipilih." })
  .min(INDONESIA_BOUNDS.minLng, "Lokasi harus berada di wilayah Indonesia.")
  .max(INDONESIA_BOUNDS.maxLng, "Lokasi harus berada di wilayah Indonesia.");

export const lokasiSchema = z.object({
  kategoriId: z.coerce.number({ error: "Pilih kategori masalah." }).int().positive("Pilih kategori masalah."),
  lat,
  lng,
  alamat: z.string().trim().max(200, "Alamat maksimal 200 karakter.").optional().default(""),
});

export const detailSchema = z.object({
  judul: z.string().trim().min(10, "Judul minimal 10 karakter.").max(100, "Judul maksimal 100 karakter."),
  deskripsi: z
    .string()
    .trim()
    .min(20, "Deskripsi minimal 20 karakter.")
    .max(1000, "Deskripsi maksimal 1.000 karakter."),
});

export const laporanSchema = lokasiSchema.extend(detailSchema.shape).extend({
  // Dikirim lewat FormData sebagai "true"/"false"; wajib dipilih eksplisit.
  isAnonim: z.enum(["true", "false"], { error: "Pilih cara nama ditampilkan." }).transform((v) => v === "true"),
});

export type LaporanInput = z.infer<typeof laporanSchema>;
