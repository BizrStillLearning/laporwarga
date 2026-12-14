import type { Metadata } from "next";
import { requireRole } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { LaporWizard } from "./LaporWizard";

export const metadata: Metadata = { title: "Buat Laporan" };

export default async function LaporPage() {
  // Layout sudah memeriksa, tapi page dirender paralel dengan layout: cek ulang di sini.
  const session = await requireRole("warga");
  const kategori = await prisma.kategori.findMany({ select: { id: true, nama: true }, orderBy: { nama: "asc" } });

  return (
    <div className="mx-auto max-w-2xl">
      <h1 className="text-xl md:text-2xl">Buat Laporan</h1>
      <p className="mt-1 text-sm text-ink-muted">Tiga langkah singkat. Isianmu tetap tersimpan saat berpindah langkah.</p>
      <LaporWizard kategori={kategori} namaPelapor={session.nama} />
    </div>
  );
}
