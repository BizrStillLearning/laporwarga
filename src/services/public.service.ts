import "server-only";
import { cache } from "react";
import { unstable_cache } from "next/cache";
import type { StatusLaporan } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import type { Session } from "@/lib/auth";
import {
  serializePublicLaporan,
  serializePublicPoint,
  type LaporanPublik,
  type TitikPublik,
} from "@/lib/serializers/public-laporan";

/** Tag cache data publik; di-revalidate setelah laporan baru / perubahan status. */
export const PUBLIK_TAG = "publik";

const STATUS_AKTIF: StatusLaporan[] = ["diterima", "diverifikasi", "diproses"];

/** Detail publik satu tiket. Select minimal: dari pelapor hanya `nama` (dipakai bila tidak anonim). */
// cache(): generateMetadata + page memakai satu query per request.
export const getLaporanPublik = cache(async (tiket: string): Promise<LaporanPublik | null> => {
  const l = await prisma.laporan.findUnique({
    where: { tiket },
    select: {
      tiket: true,
      judul: true,
      deskripsi: true,
      lat: true,
      lng: true,
      status: true,
      prioritas: true,
      isAnonim: true,
      createdAt: true,
      selesaiAt: true,
      user: { select: { nama: true } },
      kategori: { select: { nama: true } },
      instansi: { select: { nama: true } },
      media: { select: { url: true, jenis: true }, orderBy: { id: "asc" } },
      statusLog: {
        orderBy: { createdAt: "asc" },
        select: {
          id: true,
          statusKe: true,
          catatan: true,
          createdAt: true,
          user: { select: { peran: true, instansi: { select: { nama: true } } } },
        },
      },
      _count: { select: { dukungan: true } },
    },
  });
  return l ? serializePublicLaporan(l) : null;
});

export type DukungInfo =
  | { boleh: true; laporanId: number }
  | { boleh: false; alasan: "tamu" | "bukan-warga" | "milik-sendiri" | "sudah" | "tidak-aktif" };

/** Kelayakan tombol Dukung dihitung di server; userId pelapor tidak pernah keluar dari fungsi ini. */
export async function getDukungInfo(tiket: string, session: Session | null): Promise<DukungInfo> {
  if (!session) return { boleh: false, alasan: "tamu" };
  if (session.peran !== "warga") return { boleh: false, alasan: "bukan-warga" };
  const l = await prisma.laporan.findUnique({
    where: { tiket },
    select: {
      id: true,
      userId: true,
      status: true,
      dukungan: { where: { userId: session.userId }, select: { id: true } },
    },
  });
  if (!l || !STATUS_AKTIF.includes(l.status)) return { boleh: false, alasan: "tidak-aktif" };
  if (l.userId === session.userId) return { boleh: false, alasan: "milik-sendiri" };
  if (l.dukungan.length > 0) return { boleh: false, alasan: "sudah" };
  return { boleh: true, laporanId: l.id };
}

export const getLaporanSelesaiTerbaru = unstable_cache(
  async (take: number) => {
    const rows = await prisma.laporan.findMany({
      where: { status: "selesai" },
      orderBy: { selesaiAt: "desc" },
      take,
      select: { tiket: true, judul: true, status: true, selesaiAt: true, kategori: { select: { nama: true } } },
    });
    return rows.map((r) => ({
      tiket: r.tiket,
      judul: r.judul,
      status: r.status,
      kategori: r.kategori.nama,
      selesaiAt: r.selesaiAt?.toISOString() ?? null,
    }));
  },
  ["publik-selesai-terbaru"],
  { revalidate: 60, tags: [PUBLIK_TAG] },
);

// shortcut: maksimal 500 titik terbaru tanpa clustering; cukup untuk data simulasi. Tambah clustering/bbox bila ribuan.
export const getTitikPeta = unstable_cache(
  async (): Promise<TitikPublik[]> => {
    const rows = await prisma.laporan.findMany({
      where: { status: { not: "ditolak" } },
      orderBy: { createdAt: "desc" },
      take: 500,
      select: { tiket: true, judul: true, status: true, lat: true, lng: true, kategori: { select: { id: true, nama: true } } },
    });
    return rows.map(serializePublicPoint);
  },
  ["publik-titik-peta"],
  { revalidate: 60, tags: [PUBLIK_TAG] },
);

type RingkasRow = { selesai: bigint; rata_jam: number | null; tepat_waktu: bigint; selesai_ber_sla: bigint };
type InstansiRow = {
  id: number;
  nama: string;
  ditugaskan: bigint;
  selesai: bigint;
  rata_jam: number | null;
  tepat_waktu: bigint;
  terlambat: bigint;
};

export type StatistikPublik = Awaited<ReturnType<typeof hitungStatistik>>;

async function hitungStatistik() {
  const [perStatus, perKategoriRaw, kategori, [ringkas], instansiRows] = await Promise.all([
    prisma.laporan.groupBy({ by: ["status"], _count: { _all: true } }),
    prisma.laporan.groupBy({ by: ["kategoriId"], _count: { _all: true } }),
    prisma.kategori.findMany({ select: { id: true, nama: true } }),
    prisma.$queryRaw<RingkasRow[]>`
      SELECT
        COUNT(*) FILTER (WHERE status = 'selesai') AS selesai,
        (AVG(EXTRACT(EPOCH FROM (selesai_at - created_at)) / 3600) FILTER (WHERE status = 'selesai'))::float8 AS rata_jam,
        COUNT(*) FILTER (WHERE status = 'selesai' AND selesai_at <= sla_tenggat) AS tepat_waktu,
        COUNT(*) FILTER (WHERE status = 'selesai' AND sla_tenggat IS NOT NULL) AS selesai_ber_sla
      FROM laporan`,
    prisma.$queryRaw<InstansiRow[]>`
      SELECT
        i.id, i.nama,
        COUNT(l.id) AS ditugaskan,
        COUNT(l.id) FILTER (WHERE l.status = 'selesai') AS selesai,
        (AVG(EXTRACT(EPOCH FROM (l.selesai_at - l.verified_at)) / 3600) FILTER (WHERE l.status = 'selesai'))::float8 AS rata_jam,
        COUNT(l.id) FILTER (WHERE l.status = 'selesai' AND l.selesai_at <= l.sla_tenggat) AS tepat_waktu,
        COUNT(l.id) FILTER (WHERE l.status IN ('diverifikasi', 'diproses') AND l.sla_tenggat < NOW()) AS terlambat
      FROM instansi i
      LEFT JOIN laporan l ON l.instansi_id = i.id
      GROUP BY i.id, i.nama`,
  ]);

  const statusCount = Object.fromEntries(
    (["diterima", "diverifikasi", "diproses", "selesai", "ditolak"] as const).map((s) => [
      s,
      perStatus.find((p) => p.status === s)?._count._all ?? 0,
    ]),
  ) as Record<StatusLaporan, number>;
  const total = Object.values(statusCount).reduce((a, b) => a + b, 0);
  const selesai = Number(ringkas.selesai);
  const selesaiBerSla = Number(ringkas.selesai_ber_sla);

  const pct = (a: number, b: number) => (b > 0 ? Math.round((a / b) * 100) : null);

  return {
    total,
    perStatus: statusCount,
    perKategori: kategori
      .map((k) => ({ nama: k.nama, jumlah: perKategoriRaw.find((p) => p.kategoriId === k.id)?._count._all ?? 0 }))
      .sort((a, b) => b.jumlah - a.jumlah),
    // Rasio selesai dihitung dari laporan yang tidak ditolak.
    rasioSelesai: pct(selesai, total - statusCount.ditolak),
    rataJamSelesai: ringkas.rata_jam === null ? null : Math.round(ringkas.rata_jam),
    kepatuhanSla: pct(Number(ringkas.tepat_waktu), selesaiBerSla),
    instansi: instansiRows
      .map((r) => {
        const sel = Number(r.selesai);
        return {
          nama: r.nama,
          ditugaskan: Number(r.ditugaskan),
          selesai: sel,
          rataJam: r.rata_jam === null ? null : Math.round(r.rata_jam),
          tepatWaktu: pct(Number(r.tepat_waktu), sel),
          terlambat: Number(r.terlambat),
        };
      })
      // Peringkat: kepatuhan SLA tertinggi, lalu jumlah selesai terbanyak.
      .sort((a, b) => (b.tepatWaktu ?? -1) - (a.tepatWaktu ?? -1) || b.selesai - a.selesai),
  };
}

export const getStatistikPublik = unstable_cache(hitungStatistik, ["publik-statistik"], { revalidate: 60, tags: [PUBLIK_TAG] });
