import { beforeEach, describe, expect, it, vi } from "vitest";
import type { StatusLaporan } from "@prisma/client";

// Prisma palsu: $transaction menjalankan callback dengan tx yang sama.
const db = vi.hoisted(() => {
  const state = { laporan: null as { status: string; instansiId: number | null } | null };
  const tx = {
    laporan: {
      findUnique: vi.fn(async () => state.laporan),
      updateMany: vi.fn(async () => ({ count: 1 })),
    },
    instansi: { findUnique: vi.fn(async ({ where }: { where: { id: number } }) => ({ id: where.id })) },
    laporanMedia: { createMany: vi.fn(async () => ({ count: 1 })) },
    statusLog: { create: vi.fn(async () => ({})) },
  };
  return { state, tx, prisma: { ...tx, $transaction: vi.fn(async (fn: (t: typeof tx) => unknown) => fn(tx)) } };
});
vi.mock("@/lib/prisma", () => ({ prisma: db.prisma }));

import { SLA_HARI, StatusError, hitungSlaTenggat, ubahStatus, type Aktor } from "@/services/status.service";

const admin: Aktor = { userId: 1, peran: "admin", instansiId: null };
const petugas: Aktor = { userId: 2, peran: "petugas", instansiId: 10 };

function setLaporan(status: StatusLaporan, instansiId: number | null = 10) {
  db.state.laporan = { status, instansiId };
}

async function expectStatusError(p: Promise<unknown>, status: number) {
  const err = await p.catch((e) => e);
  expect(err).toBeInstanceOf(StatusError);
  expect((err as StatusError).status).toBe(status);
}

beforeEach(() => {
  vi.clearAllMocks();
  db.tx.laporan.updateMany.mockResolvedValue({ count: 1 });
});

describe("transisi ilegal ditolak (422)", () => {
  const kasus: [StatusLaporan, Aktor, Parameters<typeof ubahStatus>[0]["input"]][] = [
    ["diterima", petugas, { ke: "diproses", catatan: "Mulai perbaikan jalan" }], // melompat
    ["diterima", petugas, { ke: "selesai", catatan: "Sudah beres semua", fotoBuktiUrls: ["u"] }], // melompat
    ["diverifikasi", admin, { ke: "ditolak", catatan: "Bukan wewenang kami" }], // tolak hanya dari diterima
    ["diproses", admin, { ke: "diverifikasi", instansiId: 10, prioritas: "tinggi" }], // mundur
    ["selesai", petugas, { ke: "diproses", catatan: "Buka ulang laporan" }], // status akhir
    ["ditolak", admin, { ke: "diverifikasi", instansiId: 10, prioritas: "rendah" }], // status akhir
  ];

  it.each(kasus)("dari %s ditolak", async (dari, aktor, input) => {
    setLaporan(dari);
    await expectStatusError(ubahStatus({ laporanId: 5, aktor, input }), 422);
    expect(db.tx.laporan.updateMany).not.toHaveBeenCalled();
    expect(db.tx.statusLog.create).not.toHaveBeenCalled();
  });

  it("perubahan serentak (status sudah berubah) ditolak tanpa menulis log", async () => {
    setLaporan("diverifikasi");
    db.tx.laporan.updateMany.mockResolvedValue({ count: 0 });
    await expectStatusError(
      ubahStatus({ laporanId: 5, aktor: petugas, input: { ke: "diproses", catatan: "Mulai perbaikan jalan" } }),
      422,
    );
    expect(db.tx.statusLog.create).not.toHaveBeenCalled();
  });

  it("petugas instansi lain ditolak 403", async () => {
    setLaporan("diverifikasi", 99);
    await expectStatusError(
      ubahStatus({ laporanId: 5, aktor: petugas, input: { ke: "diproses", catatan: "Mulai perbaikan jalan" } }),
      403,
    );
  });
});

describe("selesai", () => {
  it("tanpa foto bukti ditolak sebelum menyentuh database", async () => {
    setLaporan("diproses");
    await expectStatusError(
      ubahStatus({ laporanId: 5, aktor: petugas, input: { ke: "selesai", catatan: "Lubang sudah ditambal", fotoBuktiUrls: [] } }),
      422,
    );
    expect(db.prisma.$transaction).not.toHaveBeenCalled();
    expect(db.tx.statusLog.create).not.toHaveBeenCalled();
  });

  it("dengan foto bukti menyimpan media bukti + tepat 1 log", async () => {
    setLaporan("diproses");
    await ubahStatus({
      laporanId: 5,
      aktor: petugas,
      input: { ke: "selesai", catatan: "Lubang sudah ditambal", fotoBuktiUrls: ["https://x/a.webp"] },
    });
    expect(db.tx.laporanMedia.createMany).toHaveBeenCalledWith({
      data: [{ laporanId: 5, url: "https://x/a.webp", jenis: "bukti" }],
    });
    expect(db.tx.statusLog.create).toHaveBeenCalledTimes(1);
    expect(db.tx.statusLog.create).toHaveBeenCalledWith({
      data: expect.objectContaining({ statusDari: "diproses", statusKe: "selesai" }),
    });
  });
});

describe("slaTenggat", () => {
  const now = new Date("2026-12-14T03:00:00.000Z");

  it.each([
    ["tinggi", "2026-12-17T03:00:00.000Z"],
    ["sedang", "2026-12-21T03:00:00.000Z"],
    ["rendah", "2026-12-28T03:00:00.000Z"],
  ] as const)("prioritas %s", async (prioritas, expected) => {
    expect(hitungSlaTenggat(prioritas, now).toISOString()).toBe(expected);

    setLaporan("diterima", null);
    await ubahStatus({ laporanId: 5, aktor: admin, input: { ke: "diverifikasi", instansiId: 10, prioritas }, now });
    expect(db.tx.laporan.updateMany).toHaveBeenCalledWith({
      where: { id: 5, status: "diterima" },
      data: expect.objectContaining({
        status: "diverifikasi",
        instansiId: 10,
        prioritas,
        verifiedAt: now,
        slaTenggat: new Date(expected),
      }),
    });
    expect(db.tx.statusLog.create).toHaveBeenCalledTimes(1);
  });

  it("nilai SLA sesuai PRD 8.6", () => {
    expect(SLA_HARI).toEqual({ tinggi: 3, sedang: 7, rendah: 14 });
  });
});
