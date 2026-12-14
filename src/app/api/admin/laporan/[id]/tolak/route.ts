import { NextResponse } from "next/server";
import { requireApiRole } from "@/lib/auth";
import { errorJson, invalidJson, notFoundJson, parseId, revalidatePublik } from "@/lib/api";
import { tolakSchema } from "@/lib/validation/status";
import { ubahStatus } from "@/services/status.service";

export async function POST(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const auth = await requireApiRole("admin");
  if ("response" in auth) return auth.response;

  const id = await parseId(params);
  if (!id) return notFoundJson();
  const parsed = tolakSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return invalidJson(parsed.error);

  try {
    const result = await ubahStatus({
      laporanId: id,
      aktor: auth.session,
      input: { ke: "ditolak", catatan: parsed.data.alasan },
    });
    revalidatePublik();
    return NextResponse.json(result);
  } catch (err) {
    return errorJson(err, "tolak gagal");
  }
}
