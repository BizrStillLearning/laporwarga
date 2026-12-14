import { NextResponse } from "next/server";
import { z } from "zod";
import { getTitikPeta } from "@/services/public.service";

const querySchema = z.object({
  status: z.enum(["diterima", "diverifikasi", "diproses", "selesai"]).optional(),
  kategoriId: z.coerce.number().int().positive().optional(),
});

/** Titik laporan publik; koordinat sudah dibulatkan 3 desimal oleh serializePublicPoint. */
export async function GET(request: Request) {
  const q = new URL(request.url).searchParams;
  const parsed = querySchema.safeParse({
    status: q.get("status") || undefined,
    kategoriId: q.get("kategoriId") || undefined,
  });
  if (!parsed.success) return NextResponse.json({ error: "Parameter filter tidak valid." }, { status: 400 });

  const { status, kategoriId } = parsed.data;
  const data = (await getTitikPeta()).filter(
    (t) => (!status || t.status === status) && (!kategoriId || t.kategoriId === kategoriId),
  );
  return NextResponse.json({ data }, { headers: { "Cache-Control": "public, s-maxage=60, stale-while-revalidate=300" } });
}
