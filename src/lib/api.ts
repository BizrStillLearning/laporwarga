import "server-only";
import { revalidateTag } from "next/cache";
import { NextResponse } from "next/server";
import type { z } from "zod";
import { PUBLIK_TAG } from "@/services/public.service";
import { StatusError } from "@/services/status.service";
import { ImageValidationError } from "./image";
import { toFieldErrors } from "./validation/auth";

/** Ambil `[id]` numerik dari params route; null bila tidak valid. */
export async function parseId(params: Promise<{ id: string }>): Promise<number | null> {
  const id = Number((await params).id);
  return Number.isInteger(id) && id > 0 ? id : null;
}

export const notFoundJson = () => NextResponse.json({ error: "Laporan tidak ditemukan." }, { status: 404 });

export function invalidJson(error: z.ZodError) {
  return NextResponse.json(
    { error: "Periksa kembali isian.", fields: toFieldErrors(error) },
    { status: 400 },
  );
}

/** Ubah error service jadi respons JSON; error tak dikenal dicatat dan disamarkan. */
export function errorJson(err: unknown, konteks: string) {
  if (err instanceof StatusError) return NextResponse.json({ error: err.message }, { status: err.status });
  if (err instanceof ImageValidationError) {
    return NextResponse.json({ error: err.message, fields: { foto: err.message } }, { status: 400 });
  }
  console.error(konteks, err);
  return NextResponse.json({ error: "Perubahan belum tersimpan karena gangguan sistem. Coba lagi." }, { status: 500 });
}

/** Segarkan statistik/peta publik setelah data laporan berubah. */
export const revalidatePublik = () => revalidateTag(PUBLIK_TAG);
