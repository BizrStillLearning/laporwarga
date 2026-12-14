import "server-only";
import { Prisma, type StatusLaporan } from "@prisma/client";
import { prisma } from "@/lib/prisma";

export const RADIUS_SERUPA_M = 50;
const HARI_SERUPA = 30;
const MAKS_SERUPA = 5;
// ~111.32 km per derajat lintang; prefilter kotak agar index (lat, lng) terpakai sebelum Haversine.
const DERAJAT_LAT = RADIUS_SERUPA_M / 111_320;

export type LaporanSerupa = {
  id: number;
  tiket: string;
  judul: string;
  status: StatusLaporan;
  createdAt: Date;
  jarakMeter: number;
  jumlahDukungan: number;
  milikSendiri: boolean;
  sudahDidukung: boolean;
};

type Row = {
  id: number;
  tiket: string;
  judul: string;
  status: StatusLaporan;
  created_at: Date;
  user_id: number;
  jarak_m: number;
  jumlah_dukungan: bigint;
  sudah_didukung: boolean;
};

/** Laporan aktif kategori sama, ≤50 m, 30 hari terakhir, maks 5 terdekat. Tanpa koordinat/identitas. */
export async function findSimilarReports(params: {
  kategoriId: number;
  lat: number;
  lng: number;
  viewerId: number;
}): Promise<LaporanSerupa[]> {
  const { kategoriId, lat, lng, viewerId } = params;
  const dLng = DERAJAT_LAT / Math.max(Math.cos((lat * Math.PI) / 180), 0.01);
  const sejak = new Date(Date.now() - HARI_SERUPA * 24 * 60 * 60 * 1000);

  const rows = await prisma.$queryRaw<Row[]>(Prisma.sql`
    SELECT * FROM (
      SELECT
        l.id, l.tiket, l.judul, l.status, l.created_at, l.user_id,
        6371000 * 2 * ASIN(SQRT(
          POWER(SIN(RADIANS(l.lat::float8 - ${lat}) / 2), 2) +
          COS(RADIANS(${lat})) * COS(RADIANS(l.lat::float8)) *
          POWER(SIN(RADIANS(l.lng::float8 - ${lng}) / 2), 2)
        )) AS jarak_m,
        (SELECT COUNT(*) FROM dukungan d WHERE d.laporan_id = l.id) AS jumlah_dukungan,
        EXISTS (SELECT 1 FROM dukungan d WHERE d.laporan_id = l.id AND d.user_id = ${viewerId}) AS sudah_didukung
      FROM laporan l
      WHERE l.kategori_id = ${kategoriId}
        AND l.status IN ('diterima', 'diverifikasi', 'diproses')
        AND l.created_at >= ${sejak}
        AND l.lat BETWEEN ${lat - DERAJAT_LAT} AND ${lat + DERAJAT_LAT}
        AND l.lng BETWEEN ${lng - dLng} AND ${lng + dLng}
    ) t
    WHERE t.jarak_m <= ${RADIUS_SERUPA_M}
    ORDER BY t.jarak_m ASC
    LIMIT ${MAKS_SERUPA}
  `);

  return rows.map((r) => ({
    id: r.id,
    tiket: r.tiket,
    judul: r.judul,
    status: r.status,
    createdAt: r.created_at,
    jarakMeter: Math.round(r.jarak_m),
    jumlahDukungan: Number(r.jumlah_dukungan),
    milikSendiri: r.user_id === viewerId,
    sudahDidukung: r.sudah_didukung,
  }));
}
