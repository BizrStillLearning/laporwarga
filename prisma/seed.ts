// DemoSeeder Fase 1: master data + 3 akun demo. Laporan simulasi menyusul di fase berikutnya.
// Idempoten: aman dijalankan berulang (`npx prisma db seed`).
import { PrismaClient } from "@prisma/client";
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

  console.log(`Seed selesai: ${INSTANSI.length} instansi, ${KATEGORI.length} kategori, ${akun.length} akun demo.`);
}

main()
  .catch((err) => {
    console.error(err);
    process.exitCode = 1;
  })
  .finally(() => prisma.$disconnect());
