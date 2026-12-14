import { describe, expect, it } from "vitest";
import { Prisma } from "@prisma/client";
import {
  NAMA_ANONIM,
  serializePublicLaporan,
  serializePublicPoint,
  type LaporanPublikInput,
} from "@/lib/serializers/public-laporan";

const NAMA_ASLI = "Siti Rahmawati";
const NAMA_STAF = "Budi Santoso";

// Input sengaja membawa field sensitif ekstra (seperti hasil `include` yang ceroboh)
// untuk membuktikan serializer memakai whitelist, bukan meneruskan objek.
function input(isAnonim: boolean): LaporanPublikInput {
  return {
    id: 77,
    userId: 42,
    tiket: "LW-20261214-0042",
    judul: "Jalan berlubang di depan sekolah",
    deskripsi: "Lubang besar membahayakan pengendara motor.",
    lat: new Prisma.Decimal("-6.2012345"),
    lng: new Prisma.Decimal("106.8166789"),
    status: "selesai",
    prioritas: "tinggi",
    isAnonim,
    createdAt: new Date("2026-12-01T01:00:00Z"),
    selesaiAt: new Date("2026-12-03T01:00:00Z"),
    user: { nama: NAMA_ASLI, email: "siti@contoh.id", passwordHash: "$2b$12$rahasia", id: 42 },
    kategori: { nama: "Jalan Rusak" },
    instansi: { nama: "Dinas Pekerjaan Umum Kota" },
    media: [
      { url: "https://x/awal.webp", jenis: "awal" },
      { url: "https://x/bukti.webp", jenis: "bukti" },
    ],
    statusLog: [
      { id: 1, statusKe: "diterima", catatan: null, createdAt: new Date(), user: { peran: "warga", instansi: null, nama: NAMA_ASLI } },
      { id: 2, statusKe: "diverifikasi", catatan: null, createdAt: new Date(), user: { peran: "admin", instansi: null, nama: NAMA_STAF } },
      {
        id: 3,
        statusKe: "selesai",
        catatan: "Sudah ditambal",
        createdAt: new Date(),
        user: { peran: "petugas", instansi: { nama: "Dinas Pekerjaan Umum Kota" }, nama: NAMA_STAF, email: "budi@pu.go" },
      },
    ],
    _count: { dukungan: 5 },
  } as unknown as LaporanPublikInput;
}

describe("serializePublicLaporan", () => {
  it("laporan anonim tampil tepat 'Warga Anonim' dan nama asli tidak muncul di payload", () => {
    const out = serializePublicLaporan(input(true));
    expect(out.namaPelapor).toBe(NAMA_ANONIM);
    expect(NAMA_ANONIM).toBe("Warga Anonim");
    expect(JSON.stringify(out)).not.toContain(NAMA_ASLI);
  });

  it("laporan tidak anonim hanya menampilkan nama tampilan", () => {
    expect(serializePublicLaporan(input(false)).namaPelapor).toBe(NAMA_ASLI);
  });

  it.each([true, false])("tidak pernah membawa PII/data akun (isAnonim=%s)", (anon) => {
    const json = JSON.stringify(serializePublicLaporan(input(anon)));
    for (const bocor of ["email", "passwordHash", "userId", "siti@contoh.id", "budi@pu.go", "rahasia", NAMA_STAF]) {
      expect(json).not.toContain(bocor);
    }
    expect(json).not.toMatch(/"id":77\b/);
  });

  it("koordinat dibulatkan maksimal 3 desimal", () => {
    const out = serializePublicLaporan(input(true));
    expect(out.lat).toBe(-6.201);
    expect(out.lng).toBe(106.817);
  });

  it("linimasa hanya berisi peran + instansi", () => {
    const aktor = serializePublicLaporan(input(true)).linimasa.map((l) => l.aktor);
    expect(aktor).toEqual(["Pelapor", "Admin", "Petugas · Dinas Pekerjaan Umum Kota"]);
  });

  it("memisahkan foto awal dan foto bukti", () => {
    const out = serializePublicLaporan(input(true));
    expect(out.fotoAwal).toEqual(["https://x/awal.webp"]);
    expect(out.fotoBukti).toEqual(["https://x/bukti.webp"]);
  });
});

describe("serializePublicPoint", () => {
  it("titik peta dibulatkan dan tanpa field internal", () => {
    const out = serializePublicPoint({
      id: 9,
      userId: 42,
      tiket: "LW-20261214-0001",
      judul: "Lampu mati",
      status: "diproses",
      lat: new Prisma.Decimal("-6.1234567"),
      lng: new Prisma.Decimal("106.9876543"),
      kategori: { id: 3, nama: "Lampu Jalan Mati" },
    } as unknown as Parameters<typeof serializePublicPoint>[0]);
    expect(out).toEqual({
      tiket: "LW-20261214-0001",
      judul: "Lampu mati",
      status: "diproses",
      kategoriId: 3,
      kategori: "Lampu Jalan Mati",
      lat: -6.123,
      lng: 106.988,
    });
  });
});
