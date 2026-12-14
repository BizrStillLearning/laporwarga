import "server-only";
import type { Peran, Prioritas, Prisma, StatusLaporan } from "@prisma/client";
import { prisma } from "@/lib/prisma";

// Satu-satunya pintu perubahan status laporan (Tech-Spec 5.1, PRD 8.5).
// status_log append-only: modul ini hanya pernah memanggil statusLog.create.

export const TRANSISI: Record<StatusLaporan, StatusLaporan[]> = {
  diterima: ["diverifikasi", "ditolak"],
  diverifikasi: ["diproses"],
  diproses: ["selesai"],
  selesai: [],
  ditolak: [],
};

export const SLA_HARI: Record<Prioritas, number> = {
  tinggi: 3,
  sedang: 7,
  rendah: 14,
};

/** Peran yang berwenang melakukan transisi menuju status tertentu. */
const PERAN_TRANSISI: Partial<Record<StatusLaporan, Peran>> = {
  diverifikasi: "admin",
  ditolak: "admin",
  diproses: "petugas",
  selesai: "petugas",
};

const HARI_MS = 24 * 60 * 60 * 1000;

export function hitungSlaTenggat(prioritas: Prioritas, sejak: Date): Date {
  return new Date(sejak.getTime() + SLA_HARI[prioritas] * HARI_MS);
}

export class StatusError extends Error {
  constructor(
    message: string,
    public status: number,
  ) {
    super(message);
  }
}

export type TransisiInput =
  | { ke: "diverifikasi"; instansiId: number; prioritas: Prioritas }
  | { ke: "ditolak"; catatan: string }
  | { ke: "diproses"; catatan: string }
  | { ke: "selesai"; catatan: string; fotoBuktiUrls: string[] };

export type Aktor = { userId: number; peran: Peran; instansiId: number | null };

type LaporanState = { status: StatusLaporan; instansiId: number | null };

/** Cek wewenang + legalitas transisi saja (tanpa syarat isian). Lempar StatusError. */
export function periksaWewenang(laporan: LaporanState, aktor: Aktor, ke: StatusLaporan): void {
  if (PERAN_TRANSISI[ke] !== aktor.peran) {
    throw new StatusError("Akun ini tidak berwenang melakukan perubahan status tersebut.", 403);
  }
  if (aktor.peran === "petugas" && (aktor.instansiId === null || laporan.instansiId !== aktor.instansiId)) {
    throw new StatusError("Laporan ini tidak ditugaskan ke instansimu.", 403);
  }
  if (!TRANSISI[laporan.status].includes(ke)) {
    throw new StatusError(`Status tidak dapat diubah dari "${laporan.status}" ke "${ke}".`, 422);
  }
}

/** Syarat isian per transisi. Murni, tanpa IO. */
export function validasiSyarat(input: TransisiInput): void {
  switch (input.ke) {
    case "diverifikasi":
      if (!Number.isInteger(input.instansiId) || input.instansiId <= 0 || !(input.prioritas in SLA_HARI)) {
        throw new StatusError("Verifikasi wajib memilih instansi dan prioritas.", 422);
      }
      return;
    case "ditolak":
      if (!input.catatan?.trim()) throw new StatusError("Alasan penolakan wajib diisi.", 422);
      return;
    case "diproses":
      if (!input.catatan?.trim()) throw new StatusError("Catatan tindakan wajib diisi.", 422);
      return;
    case "selesai":
      if (!input.catatan?.trim()) throw new StatusError("Catatan penyelesaian wajib diisi.", 422);
      if (!input.fotoBuktiUrls?.length) throw new StatusError("Minimal 1 foto bukti wajib diunggah.", 422);
      return;
  }
}

async function bacaLaporan(laporanId: number, db: Pick<typeof prisma, "laporan"> = prisma) {
  const laporan = await db.laporan.findUnique({
    where: { id: laporanId },
    select: { status: true, instansiId: true },
  });
  if (!laporan) throw new StatusError("Laporan tidak ditemukan.", 404);
  return laporan;
}

/** Pra-cek di luar transaksi, mis. sebelum mengunggah foto bukti agar tidak ada file yatim. */
export async function pastikanBolehTransisi(laporanId: number, aktor: Aktor, ke: StatusLaporan): Promise<void> {
  periksaWewenang(await bacaLaporan(laporanId), aktor, ke);
}

/** Ubah status dalam satu transaksi + tulis tepat 1 baris status_log. */
export async function ubahStatus(params: {
  laporanId: number;
  aktor: Aktor;
  input: TransisiInput;
  now?: Date;
}): Promise<{ status: StatusLaporan }> {
  const { laporanId, aktor, input, now = new Date() } = params;
  validasiSyarat(input);

  return prisma.$transaction(async (tx) => {
    const laporan = await bacaLaporan(laporanId, tx);
    periksaWewenang(laporan, aktor, input.ke);

    let data: Prisma.LaporanUncheckedUpdateManyInput;
    let catatan: string | null;
    switch (input.ke) {
      case "diverifikasi": {
        const instansi = await tx.instansi.findUnique({ where: { id: input.instansiId }, select: { id: true } });
        if (!instansi) throw new StatusError("Instansi tujuan tidak ditemukan.", 422);
        data = {
          instansiId: input.instansiId,
          prioritas: input.prioritas,
          verifiedAt: now,
          slaTenggat: hitungSlaTenggat(input.prioritas, now),
        };
        catatan = null;
        break;
      }
      case "selesai":
        data = { selesaiAt: now };
        catatan = input.catatan.trim();
        break;
      default:
        data = {};
        catatan = input.catatan.trim();
    }

    // Kunci optimistis: hanya berhasil bila status belum diubah oleh request lain.
    const { count } = await tx.laporan.updateMany({
      where: { id: laporanId, status: laporan.status },
      data: { ...data, status: input.ke },
    });
    if (count !== 1) throw new StatusError("Status laporan sudah berubah. Muat ulang halaman.", 422);

    if (input.ke === "selesai") {
      await tx.laporanMedia.createMany({
        data: input.fotoBuktiUrls.map((url) => ({ laporanId, url, jenis: "bukti" as const })),
      });
    }

    await tx.statusLog.create({
      data: { laporanId, userId: aktor.userId, statusDari: laporan.status, statusKe: input.ke, catatan },
    });

    return { status: input.ke };
  });
}
