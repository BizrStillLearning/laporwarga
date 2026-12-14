import type { Metadata } from "next";
import Link from "next/link";
import { ChevronRight, ClipboardCheck } from "lucide-react";
import { requireRole } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { formatTanggal } from "@/lib/format";
import { buttonClass } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { EmptyState } from "@/components/ui/EmptyState";
import { PriorityBadge } from "@/components/ui/PriorityBadge";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { SlaIndicator, isTerlambat } from "@/components/features/SlaIndicator";
import { StatStrip } from "@/components/features/StatStrip";

export const metadata: Metadata = { title: "Daftar Tugas" };

export default async function TugasPage() {
  const session = await requireRole("petugas");
  const instansiId = session.instansiId!;
  const now = new Date();

  const [tugas, selesai] = await Promise.all([
    // Select eksplisit: tanpa relasi user, jadi identitas pelapor tidak pernah terbaca.
    prisma.laporan.findMany({
      where: { instansiId, status: { in: ["diverifikasi", "diproses"] } },
      orderBy: [{ prioritas: "desc" }, { slaTenggat: "asc" }],
      select: {
        id: true,
        tiket: true,
        judul: true,
        status: true,
        prioritas: true,
        createdAt: true,
        slaTenggat: true,
        kategori: { select: { nama: true } },
      },
    }),
    prisma.laporan.count({ where: { instansiId, status: "selesai" } }),
  ]);

  return (
    <div>
      <h1 className="text-xl md:text-2xl">Daftar Tugas</h1>
      <p className="mt-1 text-sm text-ink-muted">Laporan yang ditugaskan ke instansimu, urut prioritas lalu tenggat.</p>

      <div className="mt-6">
        <StatStrip
          items={[
            { label: "Perlu ditangani", value: tugas.filter((t) => t.status === "diverifikasi").length },
            { label: "Sedang diproses", value: tugas.filter((t) => t.status === "diproses").length },
            { label: "Lewat tenggat", value: tugas.filter((t) => isTerlambat(t, now)).length, tone: "danger" },
            { label: "Selesai", value: selesai },
          ]}
        />
      </div>

      <Card flush className="mt-6 overflow-hidden">
        {tugas.length === 0 ? (
          <EmptyState
            icon={ClipboardCheck}
            title="Tidak ada tugas aktif"
            description="Semua laporan untuk instansimu sudah tertangani. Tugas baru muncul setelah Admin memverifikasi laporan."
          />
        ) : (
          <>
            <table className="hidden w-full text-sm md:table">
              <thead className="bg-surface-subtle text-left text-xs font-semibold text-ink-muted">
                <tr>
                  <th scope="col" className="px-6 py-3">Nomor tiket</th>
                  <th scope="col" className="px-3 py-3">Masalah</th>
                  <th scope="col" className="px-3 py-3">Prioritas</th>
                  <th scope="col" className="px-3 py-3">Status</th>
                  <th scope="col" className="px-3 py-3">Tenggat</th>
                  <th scope="col" className="px-6 py-3"><span className="sr-only">Aksi</span></th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {tugas.map((t) => (
                  <tr key={t.id} className="h-[52px] hover:bg-surface-subtle">
                    <td className="whitespace-nowrap px-6 py-3 font-semibold tabular-nums text-ink">{t.tiket}</td>
                    <td className="max-w-[300px] px-3 py-3">
                      <p className="truncate text-ink">{t.judul}</p>
                      <p className="text-xs text-ink-muted">{t.kategori.nama}</p>
                    </td>
                    <td className="px-3 py-3"><PriorityBadge prioritas={t.prioritas} /></td>
                    <td className="px-3 py-3"><StatusBadge status={t.status} /></td>
                    <td className="px-3 py-3">
                      <SlaIndicator laporan={t} now={now} />
                      {t.slaTenggat && (
                        <p className="mt-0.5 text-xs tabular-nums text-ink-muted">{formatTanggal(t.slaTenggat)}</p>
                      )}
                    </td>
                    <td className="px-6 py-3 text-right">
                      <Link href={`/petugas/tugas/${t.id}`} className={buttonClass("secondary", "sm")}>
                        Buka<span className="sr-only"> {t.tiket}</span>
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>

            <ul className="divide-y divide-line md:hidden">
              {tugas.map((t) => (
                <li key={t.id}>
                  <Link href={`/petugas/tugas/${t.id}`} className="flex items-center gap-3 p-4 hover:bg-surface-subtle">
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="text-sm font-semibold tabular-nums text-ink">{t.tiket}</span>
                        <StatusBadge status={t.status} />
                      </div>
                      <p className="mt-1 truncate text-sm text-ink">{t.judul}</p>
                      <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1">
                        <PriorityBadge prioritas={t.prioritas} />
                        <SlaIndicator laporan={t} now={now} />
                      </div>
                    </div>
                    <ChevronRight className="h-5 w-5 shrink-0 text-ink-muted" strokeWidth={1.75} aria-hidden />
                  </Link>
                </li>
              ))}
            </ul>
          </>
        )}
      </Card>
    </div>
  );
}
