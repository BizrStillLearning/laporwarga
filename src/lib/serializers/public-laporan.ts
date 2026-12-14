import type { JenisMedia, Peran, Prioritas, StatusLaporan } from "@prisma/client";

// Satu-satunya jalur data laporan ke halaman/API publik (Tech-Spec 4.2, PRD 8.7).
// Output dibangun dari whitelist eksplisit: field baru di input tidak akan ikut bocor.

export const NAMA_ANONIM = "Warga Anonim";

type Koordinat = number | string | { toString(): string }; // Prisma.Decimal | number

/** Bulatkan ke 3 desimal (±110 m) agar tidak menunjuk rumah pribadi. */
export function bulatkanKoordinat(v: Koordinat): number {
  return Number(Number(v.toString()).toFixed(3));
}

/** Label pelaku linimasa: peran + instansi, tidak pernah nama pribadi. */
export function labelPublikAktor(peran: Peran, instansi: string | null | undefined): string {
  if (peran === "admin") return "Admin";
  if (peran === "petugas") return instansi ? `Petugas · ${instansi}` : "Petugas";
  return "Pelapor";
}

export type LaporanPublikInput = {
  tiket: string;
  judul: string;
  deskripsi: string;
  lat: Koordinat;
  lng: Koordinat;
  status: StatusLaporan;
  prioritas: Prioritas | null;
  isAnonim: boolean;
  createdAt: Date;
  selesaiAt: Date | null;
  user: { nama: string };
  kategori: { nama: string };
  instansi: { nama: string } | null;
  media: { url: string; jenis: JenisMedia }[];
  statusLog: {
    id: number;
    statusKe: StatusLaporan;
    catatan: string | null;
    createdAt: Date;
    user: { peran: Peran; instansi: { nama: string } | null };
  }[];
  _count: { dukungan: number };
};

export type LaporanPublik = {
  tiket: string;
  judul: string;
  deskripsi: string;
  kategori: string;
  instansi: string | null;
  status: StatusLaporan;
  prioritas: Prioritas | null;
  namaPelapor: string;
  lat: number;
  lng: number;
  createdAt: string;
  selesaiAt: string | null;
  jumlahDukungan: number;
  fotoAwal: string[];
  fotoBukti: string[];
  linimasa: { id: number; status: StatusLaporan; catatan: string | null; waktu: string; aktor: string }[];
};

export function serializePublicLaporan(l: LaporanPublikInput): LaporanPublik {
  return {
    tiket: l.tiket,
    judul: l.judul,
    deskripsi: l.deskripsi,
    kategori: l.kategori.nama,
    instansi: l.instansi?.nama ?? null,
    status: l.status,
    prioritas: l.prioritas,
    namaPelapor: l.isAnonim ? NAMA_ANONIM : l.user.nama,
    lat: bulatkanKoordinat(l.lat),
    lng: bulatkanKoordinat(l.lng),
    createdAt: l.createdAt.toISOString(),
    selesaiAt: l.selesaiAt?.toISOString() ?? null,
    jumlahDukungan: l._count.dukungan,
    fotoAwal: l.media.filter((m) => m.jenis === "awal").map((m) => m.url),
    fotoBukti: l.media.filter((m) => m.jenis === "bukti").map((m) => m.url),
    linimasa: l.statusLog.map((log) => ({
      id: log.id,
      status: log.statusKe,
      catatan: log.catatan,
      waktu: log.createdAt.toISOString(),
      aktor: labelPublikAktor(log.user.peran, log.user.instansi?.nama),
    })),
  };
}

export type TitikPublikInput = {
  tiket: string;
  judul: string;
  status: StatusLaporan;
  lat: Koordinat;
  lng: Koordinat;
  kategori: { id: number; nama: string };
};

export type TitikPublik = {
  tiket: string;
  judul: string;
  status: StatusLaporan;
  kategoriId: number;
  kategori: string;
  lat: number;
  lng: number;
};

export function serializePublicPoint(p: TitikPublikInput): TitikPublik {
  return {
    tiket: p.tiket,
    judul: p.judul,
    status: p.status,
    kategoriId: p.kategori.id,
    kategori: p.kategori.nama,
    lat: bulatkanKoordinat(p.lat),
    lng: bulatkanKoordinat(p.lng),
  };
}
