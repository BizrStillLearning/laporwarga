import { NextResponse } from "next/server";
import { requireApiRole } from "@/lib/auth";
import { lokasiSchema } from "@/lib/validation/laporan";
import { findSimilarReports } from "@/services/duplicate.service";

export async function GET(request: Request) {
  const auth = await requireApiRole("warga");
  if ("response" in auth) return auth.response;

  const q = new URL(request.url).searchParams;
  const parsed = lokasiSchema
    .pick({ kategoriId: true, lat: true, lng: true })
    .safeParse({ kategoriId: q.get("kategoriId"), lat: q.get("lat"), lng: q.get("lng") });
  if (!parsed.success) return NextResponse.json({ error: "Parameter tidak valid." }, { status: 400 });

  try {
    const data = await findSimilarReports({ ...parsed.data, viewerId: auth.session.userId });
    return NextResponse.json({ data }, { headers: { "Cache-Control": "no-store" } });
  } catch (err) {
    console.error("cari laporan serupa gagal", err);
    return NextResponse.json({ error: "Gagal memuat laporan serupa." }, { status: 500 });
  }
}
