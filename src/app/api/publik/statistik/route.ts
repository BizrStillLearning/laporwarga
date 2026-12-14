import { NextResponse } from "next/server";
import { getStatistikPublik } from "@/services/public.service";

/** Agregat saja: tidak ada data per laporan maupun data pribadi. */
export async function GET() {
  const data = await getStatistikPublik();
  return NextResponse.json({ data }, { headers: { "Cache-Control": "public, s-maxage=60, stale-while-revalidate=300" } });
}
