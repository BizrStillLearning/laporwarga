import { NextResponse } from "next/server";
import { requireApiRole } from "@/lib/auth";
import { revalidatePublik } from "@/lib/api";
import { ImageValidationError } from "@/lib/image";
import { ServiceError, createLaporan } from "@/services/report.service";

export async function POST(request: Request) {
  const auth = await requireApiRole("warga");
  if ("response" in auth) return auth.response;

  const form = await request.formData().catch(() => null);
  if (!form) return NextResponse.json({ error: "Format data tidak dikenali." }, { status: 400 });

  try {
    const { tiket } = await createLaporan(auth.session.userId, form);
    revalidatePublik();
    return NextResponse.json({ tiket }, { status: 201 });
  } catch (err) {
    if (err instanceof ServiceError) {
      return NextResponse.json({ error: err.message, fields: err.fields }, { status: err.status });
    }
    if (err instanceof ImageValidationError) {
      return NextResponse.json({ error: err.message, fields: { foto: err.message } }, { status: 400 });
    }
    console.error("buat laporan gagal", err);
    return NextResponse.json(
      { error: "Laporan belum terkirim karena gangguan sistem. Isianmu masih tersimpan, coba kirim lagi." },
      { status: 500 },
    );
  }
}
