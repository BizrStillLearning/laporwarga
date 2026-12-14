import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ChevronLeft, Mail, ThumbsUp, UserRound } from "lucide-react";
import { requireRole } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { formatTanggalJam } from "@/lib/format";
import { Card } from "@/components/ui/Card";
import { PriorityBadge } from "@/components/ui/PriorityBadge";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { LocationMap } from "@/components/features/LocationMap";
import { PhotoGrid } from "@/components/features/PhotoGrid";
import { SlaIndicator } from "@/components/features/SlaIndicator";
import { StatusHistory, labelAktor } from "@/components/features/StatusHistory";
import { AdminActions } from "./AdminActions";

export const metadata: Metadata = { title: "Detail Laporan" };

export default async function AdminLaporanPage({ params }: { params: Promise<{ id: string }> }) {
  await requireRole("admin");
  const id = Number((await params).id);
  if (!Number.isInteger(id) || id <= 0) notFound();

  const [laporan, instansi] = await Promise.all([
    prisma.laporan.findUnique({
      where: { id },
      include: {
        // Identitas pelapor hanya untuk moderasi Admin (PRD 5.3).
        user: { select: { nama: true, email: true } },
        kategori: { select: { nama: true, instansiId: true } },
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
    }),
    prisma.instansi.findMany({ select: { id: true, nama: true }, orderBy: { nama: "asc" } }),
  ]);
  if (!laporan) notFound();

  const fotoAwal = laporan.media.filter((m) => m.jenis === "awal").map((m) => m.url);
  const fotoBukti = laporan.media.filter((m) => m.jenis === "bukti").map((m) => m.url);

  return (
    <div>
      <Link href="/admin/antrean" className="inline-flex min-h-[44px] items-center gap-1 text-sm font-medium text-primary hover:underline">
        <ChevronLeft className="h-4 w-4" strokeWidth={1.75} aria-hidden />
        Antrean
      </Link>

      <div className="mt-1 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <div className="min-w-0">
          <p className="text-sm font-semibold tabular-nums text-ink-muted">{laporan.tiket}</p>
          <h1 className="mt-0.5 break-words text-xl md:text-2xl">{laporan.judul}</h1>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <StatusBadge status={laporan.status} />
          {laporan.prioritas && <PriorityBadge prioritas={laporan.prioritas} />}
          <SlaIndicator laporan={laporan} />
        </div>
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-[minmax(0,1fr)_340px]">
        <div className="space-y-6">
          <Card title="Detail laporan">
            <dl className="grid grid-cols-[110px_minmax(0,1fr)] gap-x-3 gap-y-3 text-sm">
              <dt className="text-ink-muted">Kategori</dt>
              <dd className="text-ink">{laporan.kategori.nama}</dd>
              <dt className="text-ink-muted">Masuk</dt>
              <dd className="tabular-nums text-ink">{formatTanggalJam(laporan.createdAt)} WIB</dd>
              <dt className="text-ink-muted">Dukungan</dt>
              <dd className="inline-flex items-center gap-1 tabular-nums text-ink">
                <ThumbsUp className="h-4 w-4 text-ink-muted" strokeWidth={1.75} aria-hidden />
                {laporan._count.dukungan}
              </dd>
              {laporan.instansi && (
                <>
                  <dt className="text-ink-muted">Instansi</dt>
                  <dd className="text-ink">{laporan.instansi.nama}</dd>
                </>
              )}
              {laporan.slaTenggat && (
                <>
                  <dt className="text-ink-muted">Tenggat SLA</dt>
                  <dd className="tabular-nums text-ink">{formatTanggalJam(laporan.slaTenggat)} WIB</dd>
                </>
              )}
            </dl>
            <p className="mt-4 whitespace-pre-line break-words border-t border-line pt-4 text-sm text-ink">{laporan.deskripsi}</p>
          </Card>

          <Card title="Foto laporan">
            <PhotoGrid urls={fotoAwal} alt="Foto laporan" />
            {fotoBukti.length > 0 && (
              <>
                <h3 className="mb-2 mt-5 text-sm font-semibold">Foto bukti penyelesaian</h3>
                <PhotoGrid urls={fotoBukti} alt="Foto bukti" />
              </>
            )}
          </Card>

          <Card title="Lokasi" description={laporan.alamat ?? undefined}>
            <LocationMap lat={Number(laporan.lat)} lng={Number(laporan.lng)} />
            <p className="mt-2 text-xs tabular-nums text-ink-muted">
              {Number(laporan.lat).toFixed(6)}, {Number(laporan.lng).toFixed(6)}
            </p>
          </Card>
        </div>

        <div className="space-y-6">
          <Card title="Pelapor" description="Hanya terlihat oleh Admin untuk moderasi.">
            <p className="flex items-center gap-2 text-sm text-ink">
              <UserRound className="h-4 w-4 shrink-0 text-ink-muted" strokeWidth={1.75} aria-hidden />
              <span className="break-words">{laporan.user.nama}</span>
            </p>
            <p className="mt-2 flex items-center gap-2 text-sm text-ink">
              <Mail className="h-4 w-4 shrink-0 text-ink-muted" strokeWidth={1.75} aria-hidden />
              <span className="break-all">{laporan.user.email}</span>
            </p>
            <p className="mt-3 text-xs text-ink-muted">
              Tampil di publik sebagai: {laporan.isAnonim ? "Warga Anonim" : laporan.user.nama}
            </p>
          </Card>

          {laporan.status === "diterima" && (
            <AdminActions laporanId={laporan.id} tiket={laporan.tiket} instansi={instansi} defaultInstansiId={laporan.kategori.instansiId} />
          )}

          <Card title="Riwayat status">
            <StatusHistory
              items={laporan.statusLog.map((log) => ({
                id: log.id,
                statusKe: log.statusKe,
                catatan: log.catatan,
                createdAt: log.createdAt,
                aktor: labelAktor(log.user.peran, log.user.instansi?.nama),
              }))}
            />
          </Card>
        </div>
      </div>
    </div>
  );
}
