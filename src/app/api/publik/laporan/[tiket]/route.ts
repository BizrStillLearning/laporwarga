import { NextResponse } from "next/server";
import { TIKET_PATTERN } from "@/lib/tiket";
import { getLaporanPublik } from "@/services/public.service";

export async function GET(_request: Request, { params }: { params: Promise<{ tiket: string }> }) {
  const tiket = (await params).tiket.toUpperCase();
  if (!TIKET_PATTERN.test(tiket)) {
    return NextResponse.json({ error: "Format tiket: LW-YYYYMMDD-XXXX." }, { status: 400 });
  }
  const data = await getLaporanPublik(tiket);
  if (!data) return NextResponse.json({ error: "Nomor tiket tidak ditemukan." }, { status: 404 });
  return NextResponse.json({ data }, { headers: { "Cache-Control": "no-store" } });
}
