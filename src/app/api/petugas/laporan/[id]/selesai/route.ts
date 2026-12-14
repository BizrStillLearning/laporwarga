import { NextResponse } from "next/server";
import { requireApiRole } from "@/lib/auth";
import { errorJson, invalidJson, notFoundJson, parseId, revalidatePublik } from "@/lib/api";
import { deleteUploadedImages, processAndUploadImages } from "@/lib/image";
import { MAX_FOTO } from "@/lib/validation/laporan";
import { catatanSchema } from "@/lib/validation/status";
import { pastikanBolehTransisi, ubahStatus } from "@/services/status.service";

export async function POST(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const auth = await requireApiRole("petugas");
  if ("response" in auth) return auth.response;

  const id = await parseId(params);
  if (!id) return notFoundJson();
  const form = await request.formData().catch(() => null);
  if (!form) return NextResponse.json({ error: "Format data tidak dikenali." }, { status: 400 });

  const parsed = catatanSchema.safeParse({ catatan: form.get("catatan") });
  if (!parsed.success) return invalidJson(parsed.error);
  const files = form.getAll("foto").filter((f): f is File => f instanceof File && f.size > 0);
  if (files.length < 1 || files.length > MAX_FOTO) {
    return NextResponse.json(
      { error: "Lampirkan 1–3 foto bukti penyelesaian.", fields: { foto: "Lampirkan 1–3 foto bukti." } },
      { status: 422 },
    );
  }

  try {
    // Cek wewenang + instansi + status dulu agar request ilegal tidak mengunggah file.
    await pastikanBolehTransisi(id, auth.session, "selesai");
  } catch (err) {
    return errorJson(err, "pra-cek selesai gagal");
  }

  let images: Awaited<ReturnType<typeof processAndUploadImages>> = [];
  try {
    images = await processAndUploadImages(files, `bukti/${id}`);
    const result = await ubahStatus({
      laporanId: id,
      aktor: auth.session,
      input: { ke: "selesai", catatan: parsed.data.catatan, fotoBuktiUrls: images.map((i) => i.url) },
    });
    revalidatePublik();
    return NextResponse.json(result);
  } catch (err) {
    await deleteUploadedImages(images);
    return errorJson(err, "selesai gagal");
  }
}
