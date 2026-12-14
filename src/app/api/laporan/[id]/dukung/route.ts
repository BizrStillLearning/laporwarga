import { NextResponse } from "next/server";
import { requireApiRole } from "@/lib/auth";
import { ServiceError, dukungLaporan } from "@/services/report.service";

export async function POST(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  const auth = await requireApiRole("warga");
  if ("response" in auth) return auth.response;

  const id = Number((await params).id);
  if (!Number.isInteger(id) || id <= 0) {
    return NextResponse.json({ error: "Laporan tidak ditemukan." }, { status: 404 });
  }

  try {
    return NextResponse.json(await dukungLaporan(auth.session.userId, id), { status: 201 });
  } catch (err) {
    if (err instanceof ServiceError) return NextResponse.json({ error: err.message }, { status: err.status });
    console.error("dukung laporan gagal", err);
    return NextResponse.json({ error: "Dukungan belum tercatat. Coba lagi." }, { status: 500 });
  }
}
