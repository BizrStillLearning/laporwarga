import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { CheckCircle2, ChevronLeft } from "lucide-react";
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
import { PetugasActions } from "./PetugasActions";

export const metadata: Metadata = { title: "Detail Tugas" };

export default async function TugasDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const session = await requireRole("petugas");
  const id = Number((await params).id);
  if (!Number.isInteger(id) || id <= 0) notFound();

  // Dibatasi instansi sendiri. Select eksplisit tanpa userId/nama/email pelapor (PRD 8.7).
  const laporan = await prisma.laporan.findFirst({
    where: { id, instansiId: session.instansiId! },
    select: {
      id: true,
      tiket: true,
      judul: true,
      deskripsi: true,
      lat: true,
      lng: true,
      alamat: true,
      status: true,
      prioritas: true,
      createdAt: true,
      verifiedAt: true,
      slaTenggat: true,
      selesaiAt: true,
      kategori: { select: { nama: true } },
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
    },
  });
  if (!laporan) notFound();

  const fotoAwal = laporan.media.filter((m) => m.jenis === "awal").map((m) => m.url);
  const fotoBukti = laporan.media.filter((m) => m.jenis === "bukti").map((m) => m.url);

  return (
    <div>
      <Link href="/petugas/tugas" className="inline-flex min-h-[44px] items-center gap-1 text-sm font-medium text-primary hover:underline">
        <ChevronLeft className="h-4 w-4" strokeWidth={1.75} aria-hidden />
        Daftar Tugas
      </Link>

      <div className="mt-1 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <div className="min-w-0">
          <p className="text-sm font-semibold tabular-nums text-ink-muted">{laporan.tiket}</p>
          <h1 className="mt-0.5 break-words text-xl md:text-2xl">{laporan.judul}</h1>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <StatusBadge status={laporan.status} />
          <PriorityBadge prioritas={laporan.prioritas} />
          <SlaIndicator laporan={laporan} />
        </div>
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-[minmax(0,1fr)_360px]">
        <div className="space-y-6">
          <Card title="Detail laporan">
            <dl className="grid grid-cols-[110px_minmax(0,1fr)] gap-x-3 gap-y-3 text-sm">
              <dt className="text-ink-muted">Kategori</dt>
              <dd className="text-ink">{laporan.kategori.nama}</dd>
              <dt className="text-ink-muted">Pelapor</dt>
              <dd className="text-ink-muted">Identitas disembunyikan</dd>
              {laporan.verifiedAt && (
                <>
                  <dt className="text-ink-muted">Diverifikasi</dt>
                  <dd className="tabular-nums text-ink">{formatTanggalJam(laporan.verifiedAt)} WIB</dd>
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
          </Card>

          <Card title="Lokasi" description={laporan.alamat ?? undefined}>
            <LocationMap lat={Number(laporan.lat)} lng={Number(laporan.lng)} />
          </Card>
        </div>

        <div className="space-y-6">
          {(laporan.status === "diverifikasi" || laporan.status === "diproses") && (
            <PetugasActions laporanId={laporan.id} tiket={laporan.tiket} status={laporan.status} />
          )}

          {laporan.status === "selesai" && (
            <Card title="Penyelesaian">
              <p className="flex items-center gap-2 text-sm text-success">
                <CheckCircle2 className="h-4 w-4" strokeWidth={1.75} aria-hidden />
                <span className="tabular-nums">Selesai {laporan.selesaiAt && formatTanggalJam(laporan.selesaiAt)} WIB</span>
              </p>
              {fotoBukti.length > 0 && <div className="mt-3"><PhotoGrid urls={fotoBukti} alt="Foto bukti" /></div>}
            </Card>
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
