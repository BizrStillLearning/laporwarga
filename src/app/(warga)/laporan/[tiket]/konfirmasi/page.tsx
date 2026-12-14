import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { CheckCircle2, Search } from "lucide-react";
import { requireRole } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { TIKET_PATTERN } from "@/lib/tiket";
import { formatTanggalJam } from "@/lib/format";
import { buttonClass } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { CopyTicketButton } from "./CopyTicketButton";

export const metadata: Metadata = { title: "Laporan Terkirim", robots: { index: false } };

export default async function KonfirmasiPage({ params }: { params: Promise<{ tiket: string }> }) {
  const session = await requireRole("warga");
  const { tiket } = await params;
  if (!TIKET_PATTERN.test(tiket)) notFound();

  // Hanya pemilik laporan yang boleh membuka halaman konfirmasi.
  const laporan = await prisma.laporan.findFirst({
    where: { tiket, userId: session.userId },
    select: {
      tiket: true,
      judul: true,
      status: true,
      isAnonim: true,
      createdAt: true,
      kategori: { select: { nama: true } },
    },
  });
  if (!laporan) notFound();

  return (
    <div className="mx-auto max-w-xl">
      <div className="text-center">
        <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-success-soft text-success">
          <CheckCircle2 className="h-6 w-6" strokeWidth={1.75} aria-hidden />
        </span>
        <h1 className="mt-4 text-xl md:text-2xl">Laporan terkirim</h1>
        <p className="mt-2 text-sm text-ink-muted">
          Simpan nomor tiket di bawah untuk memantau perkembangan laporanmu, termasuk tanpa login.
        </p>
      </div>

      <Card className="mt-6 text-center">
        <p className="text-sm font-medium text-ink-muted">Nomor tiket</p>
        <p className="mt-1 break-all font-sans text-[28px] font-bold leading-tight tracking-wide tabular-nums text-primary sm:text-[36px]">
          {laporan.tiket}
        </p>
        <div className="mt-5 flex flex-col gap-2 sm:flex-row sm:justify-center">
          <CopyTicketButton tiket={laporan.tiket} />
          <Link href={`/laporan/${laporan.tiket}`} className={buttonClass("primary", "lg", "w-full sm:w-auto")}>
            <Search className="h-4 w-4" strokeWidth={1.75} aria-hidden />
            Lacak Laporan
          </Link>
        </div>
      </Card>

      <Card className="mt-4" title="Ringkasan">
        <dl className="grid grid-cols-[96px_1fr] gap-x-3 gap-y-3 text-sm">
          <dt className="text-ink-muted">Status</dt>
          <dd><StatusBadge status={laporan.status} /></dd>
          <dt className="text-ink-muted">Kategori</dt>
          <dd className="text-ink">{laporan.kategori.nama}</dd>
          <dt className="text-ink-muted">Judul</dt>
          <dd className="break-words text-ink">{laporan.judul}</dd>
          <dt className="text-ink-muted">Dikirim</dt>
          <dd className="tabular-nums text-ink">{formatTanggalJam(laporan.createdAt)} WIB</dd>
          <dt className="text-ink-muted">Nama publik</dt>
          <dd className="text-ink">{laporan.isAnonim ? "Warga Anonim" : session.nama}</dd>
        </dl>
      </Card>

      <p className="mt-6 text-center text-sm">
        <Link href="/laporan-saya" className="font-medium text-primary underline-offset-4 hover:underline">
          Lihat semua laporan saya
        </Link>
      </p>
    </div>
  );
}
