// DemoSeeder: master data, akun demo, dan 48 laporan simulasi (tanpa foto) untuk Beranda & Dashboard.
// Idempoten: aman dijalankan berulang (`npx prisma db seed`).
import { PrismaClient, type Prioritas, type StatusLaporan } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

// Password bersama untuk akun demo juri. Bisa ditimpa lewat env DEMO_PASSWORD.
const DEMO_PASSWORD = process.env.DEMO_PASSWORD ?? "Demo1234!";

const INSTANSI = [
  { key: "pu", nama: "Dinas Pekerjaan Umum Kota", wilayah: "Kota Simulasi" },
  { key: "lh", nama: "Dinas Lingkungan Hidup Kota", wilayah: "Kota Simulasi" },
  { key: "hub", nama: "Dinas Perhubungan Kota", wilayah: "Kota Simulasi" },
  { key: "pkp", nama: "Dinas Perumahan dan Kawasan Permukiman Kota", wilayah: "Kota Simulasi" },
] as const;

type InstansiKey = (typeof INSTANSI)[number]["key"];

const KATEGORI: { nama: string; instansi: InstansiKey }[] = [
  { nama: "Jalan Rusak", instansi: "pu" },
  { nama: "Drainase Tersumbat", instansi: "pu" },
  { nama: "Sampah Menumpuk", instansi: "lh" },
  { nama: "Lampu Jalan Mati", instansi: "hub" },
  { nama: "Fasilitas Umum Rusak", instansi: "pkp" },
  // Instansi bawaan saja; admin memilih instansi yang tepat saat verifikasi.
  { nama: "Lainnya", instansi: "pkp" },
];

async function main() {
  // Instansi tidak punya kolom unik selain id, jadi cari berdasarkan nama.
  const instansiId = {} as Record<InstansiKey, number>;
  for (const i of INSTANSI) {
    const existing = await prisma.instansi.findFirst({ where: { nama: i.nama } });
    const row = existing ?? (await prisma.instansi.create({ data: { nama: i.nama, wilayah: i.wilayah } }));
    instansiId[i.key] = row.id;
  }

  for (const k of KATEGORI) {
    await prisma.kategori.upsert({
      where: { nama: k.nama },
      update: { instansiId: instansiId[k.instansi] },
      create: { nama: k.nama, instansiId: instansiId[k.instansi] },
    });
  }

  const passwordHash = await bcrypt.hash(DEMO_PASSWORD, 12);
  const akun = [
    { email: "warga@laporwarga.demo", nama: "Warga Demo", peran: "warga", instansiId: null },
    { email: "admin@laporwarga.demo", nama: "Admin Demo", peran: "admin", instansiId: null },
    { email: "petugas.pu@laporwarga.demo", nama: "Petugas PU Demo", peran: "petugas", instansiId: instansiId.pu },
  ] as const;

  for (const a of akun) {
    await prisma.user.upsert({
      where: { email: a.email },
      update: { nama: a.nama, peran: a.peran, instansiId: a.instansiId, passwordHash },
      create: { ...a, passwordHash },
    });
  }

  // Akun pendukung data simulasi: petugas tiap instansi lain + beberapa warga.
  const pendukung = [
    { email: "petugas.lh@laporwarga.demo", nama: "Petugas LH Demo", peran: "petugas", instansiId: instansiId.lh },
    { email: "petugas.hub@laporwarga.demo", nama: "Petugas Hub Demo", peran: "petugas", instansiId: instansiId.hub },
    { email: "petugas.pkp@laporwarga.demo", nama: "Petugas PKP Demo", peran: "petugas", instansiId: instansiId.pkp },
    ...["Rina", "Agus", "Dewi", "Hendra", "Maya"].map((n) => ({
      email: `${n.toLowerCase()}@warga.demo`,
      nama: `${n} (Simulasi)`,
      peran: "warga" as const,
      instansiId: null,
    })),
  ] as const;
  for (const a of pendukung) {
    await prisma.user.upsert({
      where: { email: a.email },
      update: { nama: a.nama, peran: a.peran, instansiId: a.instansiId },
      create: { ...a, passwordHash },
    });
  }

  const jumlahLaporan = await seedLaporanSimulasi();
  console.log(
    `Seed selesai: ${INSTANSI.length} instansi, ${KATEGORI.length} kategori, ${akun.length + pendukung.length} akun, ${jumlahLaporan} laporan simulasi baru.`,
  );
}

// ---------------------------------------------------------------------------
// Laporan simulasi: deterministik (PRNG ber-seed) agar demo konsisten.
// Status log selalu konsisten dengan status akhir (diterima -> ... -> status akhir).

const SLA_HARI: Record<Prioritas, number> = { tinggi: 3, sedang: 7, rendah: 14 }; // sama dengan status.service
const JAM = 3_600_000;

function prng(seed: number) {
  return () => {
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const CONTOH: Record<string, { judul: string; deskripsi: string }[]> = {
  "Jalan Rusak": [
    { judul: "Jalan berlubang dekat sekolah dasar", deskripsi: "Lubang selebar satu meter di lajur kiri, sering membuat pengendara motor oleng saat hujan." },
    { judul: "Aspal mengelupas di tikungan pasar", deskripsi: "Permukaan aspal terkelupas sepanjang kurang lebih sepuluh meter dan berbatu lepas." },
  ],
  "Drainase Tersumbat": [
    { judul: "Saluran air tersumbat sampah plastik", deskripsi: "Air menggenang setiap hujan deras karena saluran tertutup sampah dan lumpur." },
    { judul: "Gorong-gorong meluap ke jalan", deskripsi: "Gorong-gorong di mulut gang meluap dan genangan bertahan hingga sore hari." },
  ],
  "Sampah Menumpuk": [
    { judul: "Tumpukan sampah di lahan kosong", deskripsi: "Sampah rumah tangga menumpuk lebih dari seminggu dan menimbulkan bau menyengat." },
    { judul: "TPS penuh dan meluber ke trotoar", deskripsi: "Kontainer TPS penuh sehingga sampah meluber dan menutup sebagian trotoar." },
  ],
  "Lampu Jalan Mati": [
    { judul: "Tiga lampu jalan padam berturut-turut", deskripsi: "Ruas jalan gelap total pada malam hari sehingga rawan bagi pejalan kaki." },
    { judul: "Lampu penerangan berkedip di jembatan", deskripsi: "Lampu di atas jembatan berkedip dan sering padam setelah pukul sembilan malam." },
  ],
  "Fasilitas Umum Rusak": [
    { judul: "Bangku taman patah di area bermain", deskripsi: "Dua bangku taman patah pada bagian sandaran dan berisiko melukai anak-anak." },
    { judul: "Atap halte bocor dan berkarat", deskripsi: "Atap halte bocor saat hujan sehingga penumpang tidak dapat berteduh." },
  ],
};

// Komposisi status akhir: 48 laporan.
const KOMPOSISI: [StatusLaporan, number][] = [
  ["diterima", 8],
  ["diverifikasi", 8],
  ["diproses", 10],
  ["selesai", 16],
  ["ditolak", 6],
];

async function seedLaporanSimulasi(): Promise<number> {
  const TIKET_PENANDA = "-9000"; // nomor urut 9000+ khusus data simulasi
  if (await prisma.laporan.findFirst({ where: { tiket: { endsWith: TIKET_PENANDA } }, select: { id: true } })) {
    return 0; // sudah pernah di-seed
  }

  const rand = prng(2027);
  const pick = <T,>(arr: readonly T[]) => arr[Math.floor(rand() * arr.length)];
  const warga = await prisma.user.findMany({ where: { peran: "warga" }, select: { id: true } });
  const admin = await prisma.user.findFirstOrThrow({ where: { peran: "admin" }, select: { id: true } });
  const petugas = await prisma.user.findMany({ where: { peran: "petugas" }, select: { id: true, instansiId: true } });
  // Data simulasi hanya memakai kategori spesifik.
  const kategori = await prisma.kategori.findMany({
    where: { nama: { not: "Lainnya" } },
    select: { id: true, nama: true, instansiId: true },
  });

  const now = Date.now();
  let seq = 9000;
  let dibuat = 0;

  for (const [statusAkhir, jumlah] of KOMPOSISI) {
    for (let i = 0; i < jumlah; i++) {
      const kat = pick(kategori);
      const contoh = pick(CONTOH[kat.nama] ?? CONTOH["Fasilitas Umum Rusak"]);
      const pelapor = pick(warga);
      // Diterima: 2–60 jam lalu (sebagian lewat target 24 jam). Lainnya: 3–45 hari lalu.
      const createdAt = new Date(
        statusAkhir === "diterima" ? now - (2 + rand() * 58) * JAM : now - (3 + rand() * 42) * 24 * JAM,
      );
      const tanggal = new Date(createdAt.getTime() + 7 * JAM).toISOString().slice(0, 10).replaceAll("-", "");
      const tiket = `LW-${tanggal}-${seq++}`;
      const prioritas: Prioritas = pick(["tinggi", "sedang", "sedang", "rendah"] as const);
      const petugasInstansi = petugas.find((p) => p.instansiId === kat.instansiId) ?? petugas[0];

      const log: { userId: number; statusDari: StatusLaporan | null; statusKe: StatusLaporan; catatan: string | null; createdAt: Date }[] = [
        { userId: pelapor.id, statusDari: null, statusKe: "diterima", catatan: null, createdAt },
      ];
      const data: {
        instansiId?: number;
        prioritas?: Prioritas;
        verifiedAt?: Date;
        slaTenggat?: Date;
        selesaiAt?: Date;
      } = {};

      if (statusAkhir === "ditolak") {
        log.push({
          userId: admin.id,
          statusDari: "diterima",
          statusKe: "ditolak",
          catatan: "Lokasi berada di area milik swasta sehingga di luar kewenangan instansi daerah.",
          createdAt: new Date(createdAt.getTime() + (3 + rand() * 20) * JAM),
        });
      } else if (statusAkhir !== "diterima") {
        const verifiedAt = new Date(createdAt.getTime() + (2 + rand() * 30) * JAM);
        const slaTenggat = new Date(verifiedAt.getTime() + SLA_HARI[prioritas] * 24 * JAM);
        Object.assign(data, { instansiId: kat.instansiId, prioritas, verifiedAt, slaTenggat });
        log.push({ userId: admin.id, statusDari: "diterima", statusKe: "diverifikasi", catatan: null, createdAt: verifiedAt });

        if (statusAkhir === "diproses" || statusAkhir === "selesai") {
          const prosesAt = new Date(Math.min(verifiedAt.getTime() + (4 + rand() * 40) * JAM, now - 3 * JAM));
          log.push({
            userId: petugasInstansi.id,
            statusDari: "diverifikasi",
            statusKe: "diproses",
            catatan: "Tim sudah meninjau lokasi dan menjadwalkan penanganan.",
            createdAt: prosesAt,
          });
          if (statusAkhir === "selesai") {
            // ±75% selesai sebelum tenggat SLA.
            const durasiJam = SLA_HARI[prioritas] * 24 * (rand() < 0.75 ? 0.3 + rand() * 0.6 : 1.1 + rand() * 0.5);
            // Selalu setelah prosesAt dan tidak di masa depan, agar linimasa tetap kronologis.
            const selesaiAt = new Date(
              Math.min(Math.max(verifiedAt.getTime() + durasiJam * JAM, prosesAt.getTime() + 2 * JAM), now - JAM),
            );
            data.selesaiAt = selesaiAt;
            log.push({
              userId: petugasInstansi.id,
              statusDari: "diproses",
              statusKe: "selesai",
              catatan: "Penanganan selesai dan area sudah dapat digunakan kembali dengan aman.",
              createdAt: selesaiAt,
            });
          }
        }
      }

      const pendukung = warga.filter((w) => w.id !== pelapor.id && rand() < 0.35);
      await prisma.laporan.create({
        data: {
          tiket, // urutan 9000 dibuat pertama = penanda TIKET_PENANDA
          userId: pelapor.id,
          kategoriId: kat.id,
          judul: contoh.judul,
          deskripsi: contoh.deskripsi,
          lat: -6.2 + (rand() - 0.5) * 0.12,
          lng: 106.816 + (rand() - 0.5) * 0.14,
          status: statusAkhir,
          isAnonim: rand() < 0.4,
          createdAt,
          ...data,
          statusLog: { create: log },
          dukungan: { create: pendukung.map((w) => ({ userId: w.id, createdAt })) },
        },
      });
      dibuat++;
    }
  }
  return dibuat;
}

main()
  .catch((err) => {
    console.error(err);
    process.exitCode = 1;
  })
  .finally(() => prisma.$disconnect());
