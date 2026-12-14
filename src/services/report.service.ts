import "server-only";
import { Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { awalHariWib, generateTiket } from "@/lib/tiket";
import { deleteUploadedImages, processAndUploadImages } from "@/lib/image";
import { MAX_FOTO, laporanSchema } from "@/lib/validation/laporan";
import { toFieldErrors, type FieldErrors } from "@/lib/validation/auth";

export const MAKS_LAPORAN_HARIAN = 10;
const MAKS_PERCOBAAN_TIKET = 5;

/** Error yang aman ditampilkan ke pengguna, membawa kode HTTP. */
export class ServiceError extends Error {
  constructor(
    message: string,
    public status: number,
    public fields?: FieldErrors,
  ) {
    super(message);
  }
}

function isUniqueViolation(err: unknown, field?: string): boolean {
  if (!(err instanceof Prisma.PrismaClientKnownRequestError) || err.code !== "P2002") return false;
  if (!field) return true;
  const target = err.meta?.target;
  return Array.isArray(target) ? target.includes(field) : String(target ?? "").includes(field);
}

/** Buat laporan baru dari FormData. Mengembalikan nomor tiket. */
export async function createLaporan(userId: number, form: FormData): Promise<{ tiket: string }> {
  const parsed = laporanSchema.safeParse({
    kategoriId: form.get("kategoriId"),
    lat: form.get("lat"),
    lng: form.get("lng"),
    alamat: form.get("alamat") ?? "",
    judul: form.get("judul"),
    deskripsi: form.get("deskripsi"),
    isAnonim: form.get("isAnonim"),
  });
  if (!parsed.success) {
    throw new ServiceError("Periksa kembali data laporan.", 400, toFieldErrors(parsed.error));
  }
  const data = parsed.data;

  const files = form.getAll("foto").filter((f): f is File => f instanceof File && f.size > 0);
  if (files.length < 1 || files.length > MAX_FOTO) {
    throw new ServiceError("Lampirkan 1–3 foto kondisi fasilitas.", 400, { foto: "Lampirkan 1–3 foto." });
  }

  const kategori = await prisma.kategori.findUnique({ where: { id: data.kategoriId }, select: { id: true } });
  if (!kategori) throw new ServiceError("Kategori tidak ditemukan.", 400, { kategoriId: "Pilih kategori yang tersedia." });

  // shortcut: hitung-lalu-tulis tidak atomik; dua kiriman serentak di laporan ke-10 bisa lolos jadi 11.
  // Upgrade ke advisory lock per user bila batas harus mutlak.
  const hariIni = await prisma.laporan.count({ where: { userId, createdAt: { gte: awalHariWib() } } });
  if (hariIni >= MAKS_LAPORAN_HARIAN) {
    throw new ServiceError(
      `Batas ${MAKS_LAPORAN_HARIAN} laporan per hari sudah tercapai. Silakan lanjutkan besok.`,
      429,
    );
  }

  // Storage tidak ikut transaksi DB: unggah dulu, hapus lagi bila transaksi gagal.
  const images = await processAndUploadImages(files, `laporan/${userId}`);
  try {
    for (let percobaan = 1; ; percobaan++) {
      const tiket = generateTiket();
      try {
        await prisma.$transaction(async (tx) => {
          const laporan = await tx.laporan.create({
            data: {
              tiket,
              userId,
              kategoriId: data.kategoriId,
              judul: data.judul,
              deskripsi: data.deskripsi,
              lat: data.lat,
              lng: data.lng,
              alamat: data.alamat || null,
              isAnonim: data.isAnonim,
              status: "diterima",
            },
            select: { id: true },
          });
          await tx.laporanMedia.createMany({
            data: images.map((img) => ({ laporanId: laporan.id, url: img.url, jenis: "awal" as const })),
          });
          await tx.statusLog.create({
            data: { laporanId: laporan.id, userId, statusDari: null, statusKe: "diterima" },
          });
        });
        return { tiket };
      } catch (err) {
        if (isUniqueViolation(err, "tiket") && percobaan < MAKS_PERCOBAAN_TIKET) continue;
        throw err;
      }
    }
  } catch (err) {
    await deleteUploadedImages(images);
    throw err;
  }
}

/** Dukung laporan aktif milik Warga lain, satu kali per laporan. Mengembalikan jumlah dukungan terbaru. */
export async function dukungLaporan(userId: number, laporanId: number): Promise<{ jumlahDukungan: number }> {
  const laporan = await prisma.laporan.findUnique({
    where: { id: laporanId },
    select: { userId: true, status: true },
  });
  if (!laporan) throw new ServiceError("Laporan tidak ditemukan.", 404);
  if (laporan.userId === userId) throw new ServiceError("Laporan sendiri tidak dapat didukung.", 403);
  if (laporan.status === "selesai" || laporan.status === "ditolak") {
    throw new ServiceError("Laporan ini sudah tidak aktif.", 409);
  }

  try {
    await prisma.dukungan.create({ data: { laporanId, userId } });
  } catch (err) {
    if (isUniqueViolation(err)) throw new ServiceError("Kamu sudah mendukung laporan ini.", 409);
    throw err;
  }
  return { jumlahDukungan: await prisma.dukungan.count({ where: { laporanId } }) };
}
