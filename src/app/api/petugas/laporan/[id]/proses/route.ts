import { NextResponse } from "next/server";
import { requireApiRole } from "@/lib/auth";
import { errorJson, invalidJson, notFoundJson, parseId, revalidatePublik } from "@/lib/api";
import { catatanSchema } from "@/lib/validation/status";
import { ubahStatus } from "@/services/status.service";

export async function POST(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const auth = await requireApiRole("petugas");
  if ("response" in auth) return auth.response;

  const id = await parseId(params);
  if (!id) return notFoundJson();
  const parsed = catatanSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return invalidJson(parsed.error);

  try {
    // ubahStatus menolak 403 bila laporan.instansiId !== session.instansiId.
    const result = await ubahStatus({ laporanId: id, aktor: auth.session, input: { ke: "diproses", ...parsed.data } });
    revalidatePublik();
    return NextResponse.json(result);
  } catch (err) {
    return errorJson(err, "proses gagal");
  }
}
