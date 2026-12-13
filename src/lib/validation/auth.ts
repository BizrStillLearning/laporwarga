import { z } from "zod";

// Dipakai bersama oleh API (validasi otoritatif) dan form (umpan balik cepat).
export const loginSchema = z.object({
  email: z.string().trim().toLowerCase().pipe(z.email("Format email belum benar.")),
  password: z.string().min(1, "Kata sandi wajib diisi.").max(72),
});

export const registerSchema = z.object({
  nama: z
    .string()
    .trim()
    .min(2, "Nama minimal 2 karakter.")
    .max(60, "Nama maksimal 60 karakter."),
  email: z.string().trim().toLowerCase().max(254).pipe(z.email("Format email belum benar.")),
  // bcrypt hanya memakai 72 byte pertama.
  password: z
    .string()
    .min(8, "Kata sandi minimal 8 karakter.")
    .max(72, "Kata sandi maksimal 72 karakter."),
});

export type FieldErrors = Partial<Record<string, string>>;

export function toFieldErrors(error: z.ZodError): FieldErrors {
  const out: FieldErrors = {};
  for (const issue of error.issues) {
    const key = String(issue.path[0] ?? "form");
    out[key] ??= issue.message;
  }
  return out;
}
