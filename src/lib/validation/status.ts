import { z } from "zod";

export const verifikasiSchema = z.object({
  instansiId: z.coerce.number({ error: "Pilih instansi tujuan." }).int().positive("Pilih instansi tujuan."),
  prioritas: z.enum(["rendah", "sedang", "tinggi"], { error: "Pilih prioritas." }),
});

export const tolakSchema = z.object({
  alasan: z
    .string({ error: "Alasan penolakan wajib diisi." })
    .trim()
    .min(10, "Alasan minimal 10 karakter.")
    .max(500, "Alasan maksimal 500 karakter."),
});

export const catatanSchema = z.object({
  catatan: z
    .string({ error: "Catatan wajib diisi." })
    .trim()
    .min(10, "Catatan minimal 10 karakter.")
    .max(1000, "Catatan maksimal 1.000 karakter."),
});
