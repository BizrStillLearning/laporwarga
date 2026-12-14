import type { Metadata } from "next";
import Link from "next/link";
import type { StatusLaporan } from "@prisma/client";
import { ChevronRight, Inbox, ThumbsUp } from "lucide-react";
import { requireRole } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { formatTanggalJam } from "@/lib/format";
import { buttonClass } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { EmptyState } from "@/components/ui/EmptyState";
import { STATUS_LABEL } from "@/components/ui/StatusBadge";
import { SlaIndicator, TARGET_VERIFIKASI_JAM } from "@/components/features/SlaIndicator";
import { StatStrip } from "@/components/features/StatStrip";

export const metadata: Metadata = { title: "Antrean Verifikasi" };

const URUTAN = { terlama: "Terlama", dukungan: "Dukungan terbanyak" } as const;
type Urut = keyof typeof URUTAN;

export default async function AntreanPage({ searchParams }: { searchParams: Promise<{ urut?: string }> }) {
  await requireRole("admin");
  const urut: Urut = (await searchParams).urut === "dukungan" ? "dukungan" : "terlama";
  const now = new Date();

  const [perStatus, terlambat, antrean] = await Promise.all([
    prisma.laporan.groupBy({ by: ["status"], _count: { _all: true } }),
    prisma.laporan.count({
      where: { status: "diterima", createdAt: { lt: new Date(now.getTime() - TARGET_VERIFIKASI_JAM * 3_600_000) } },
    }),
    // shortcut: maksimal 100 baris tanpa paginasi; cukup untuk demo. Tambah paginasi bila antrean nyata >100.
    prisma.laporan.findMany({
      where: { status: "diterima" },
      orderBy: urut === "dukungan" ? [{ dukungan: { _count: "desc" } }, { createdAt: "asc" }] : { createdAt: "asc" },
      take: 100,
      select: {
        id: true,
        tiket: true,
        judul: true,
        status: true,
        createdAt: true,
        slaTenggat: true,
        kategori: { select: { nama: true } },
        _count: { select: { dukungan: true } },
      },
    }),
  ]);

  const jumlah = (s: StatusLaporan) => perStatus.find((p) => p.status === s)?._count._all ?? 0;

  return (
    <div>
      <h1 className="text-xl md:text-2xl">Antrean Verifikasi</h1>
      <p className="mt-1 text-sm text-ink-muted">
        Laporan berstatus Diterima menunggu diperiksa. Target verifikasi {TARGET_VERIFIKASI_JAM} jam sejak masuk.
      </p>

      <div className="mt-6">
        <StatStrip
          items={[
            ...(["diterima", "diverifikasi", "diproses", "selesai", "ditolak"] as const).map((s) => ({
              label: STATUS_LABEL[s],
              value: jumlah(s),
            })),
            { label: "Lewat 24 jam", value: terlambat, tone: "danger" as const },
          ]}
        />
      </div>

      <Card flush className="mt-6 overflow-hidden">
        <div className="flex flex-col gap-3 border-b border-line p-4 sm:flex-row sm:items-center sm:justify-between md:px-6">
          <h2 className="text-base">
            Menunggu verifikasi <span className="tabular-nums text-ink-muted">({antrean.length})</span>
          </h2>
          <nav aria-label="Urutkan antrean" className="inline-flex rounded-btn border border-line p-0.5">
            {(Object.keys(URUTAN) as Urut[]).map((key) => (
              <Link
                key={key}
                href={key === "terlama" ? "/admin/antrean" : `/admin/antrean?urut=${key}`}
                aria-current={urut === key ? "page" : undefined}
                className="inline-flex min-h-[40px] flex-1 items-center justify-center rounded-[6px] px-3 text-sm font-medium text-ink-muted hover:text-ink aria-[current=page]:bg-primary-soft aria-[current=page]:text-primary"
              >
                {URUTAN[key]}
              </Link>
            ))}
          </nav>
        </div>

        {antrean.length === 0 ? (
          <EmptyState
            icon={Inbox}
            title="Antrean kosong"
            description="Semua laporan baru sudah diperiksa. Laporan berikutnya akan muncul di sini."
          />
        ) : (
          <>
            <table className="hidden w-full text-sm md:table">
              <thead className="bg-surface-subtle text-left text-xs font-semibold text-ink-muted">
                <tr>
                  <th scope="col" className="px-6 py-3">Nomor tiket</th>
                  <th scope="col" className="px-3 py-3">Masalah</th>
                  <th scope="col" className="px-3 py-3">Masuk</th>
                  <th scope="col" className="px-3 py-3 text-right">Dukungan</th>
                  <th scope="col" className="px-3 py-3">Target verifikasi</th>
                  <th scope="col" className="px-6 py-3"><span className="sr-only">Aksi</span></th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {antrean.map((l) => (
                  <tr key={l.id} className="h-[52px] hover:bg-surface-subtle">
                    <td className="whitespace-nowrap px-6 py-3 font-semibold tabular-nums text-ink">{l.tiket}</td>
                    <td className="max-w-[320px] px-3 py-3">
                      <p className="truncate text-ink">{l.judul}</p>
                      <p className="text-xs text-ink-muted">{l.kategori.nama}</p>
                    </td>
                    <td className="whitespace-nowrap px-3 py-3 tabular-nums text-ink-muted">{formatTanggalJam(l.createdAt)}</td>
                    <td className="px-3 py-3 text-right tabular-nums text-ink">{l._count.dukungan}</td>
                    <td className="px-3 py-3"><SlaIndicator laporan={l} now={now} /></td>
                    <td className="px-6 py-3 text-right">
                      <Link href={`/admin/laporan/${l.id}`} className={buttonClass("secondary", "sm")}>
                        Periksa<span className="sr-only"> {l.tiket}</span>
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>

            <ul className="divide-y divide-line md:hidden">
              {antrean.map((l) => (
                <li key={l.id}>
                  <Link href={`/admin/laporan/${l.id}`} className="flex items-center gap-3 p-4 hover:bg-surface-subtle">
                    <div className="min-w-0 flex-1">
                      <p className="text-sm font-semibold tabular-nums text-ink">{l.tiket}</p>
                      <p className="mt-1 truncate text-sm text-ink">{l.judul}</p>
                      <p className="mt-0.5 text-xs text-ink-muted">
                        {l.kategori.nama} · <span className="tabular-nums">{formatTanggalJam(l.createdAt)}</span>
                      </p>
                      <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1">
                        <SlaIndicator laporan={l} now={now} />
                        <span className="inline-flex items-center gap-1 text-sm tabular-nums text-ink-muted">
                          <ThumbsUp className="h-4 w-4" strokeWidth={1.75} aria-hidden />
                          {l._count.dukungan}
                          <span className="sr-only">dukungan</span>
                        </span>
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
