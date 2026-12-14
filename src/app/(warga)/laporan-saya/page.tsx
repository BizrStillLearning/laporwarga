import type { Metadata } from "next";
import Link from "next/link";
import { ChevronRight, FileText, Plus } from "lucide-react";
import { requireRole } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { formatTanggal } from "@/lib/format";
import { buttonClass } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { EmptyState } from "@/components/ui/EmptyState";
import { StatusBadge } from "@/components/ui/StatusBadge";

export const metadata: Metadata = { title: "Laporan Saya" };

export default async function LaporanSayaPage() {
  const session = await requireRole("warga");
  // shortcut: tanpa paginasi; batas 10 laporan/hari membuat daftar tetap kecil untuk MVP. Tambah paginasi bila >200 baris.
  const laporan = await prisma.laporan.findMany({
    where: { userId: session.userId },
    orderBy: { createdAt: "desc" },
    select: {
      id: true,
      tiket: true,
      judul: true,
      status: true,
      createdAt: true,
      kategori: { select: { nama: true } },
    },
  });

  return (
    <div>
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-xl md:text-2xl">Laporan Saya</h1>
          <p className="mt-1 text-sm text-ink-muted">
            <span className="tabular-nums">{laporan.length}</span> laporan yang pernah kamu kirim.
          </p>
        </div>
        {laporan.length > 0 && (
          <Link href="/lapor" className={buttonClass("primary", "md", "w-full sm:w-auto")}>
            <Plus className="h-4 w-4" strokeWidth={1.75} aria-hidden />
            Lapor Sekarang
          </Link>
        )}
      </div>

      <Card flush className="mt-6 overflow-hidden">
        {laporan.length === 0 ? (
          <EmptyState
            icon={FileText}
            title="Belum ada laporan"
            description="Temukan jalan rusak, sampah menumpuk, atau lampu jalan mati? Laporkan dan pantau penanganannya di sini."
            action={
              <Link href="/lapor" className={buttonClass("primary", "md", "w-full sm:w-auto")}>
                <Plus className="h-4 w-4" strokeWidth={1.75} aria-hidden />
                Buat laporan pertama
              </Link>
            }
          />
        ) : (
          <>
            {/* Desktop: tabel */}
            <table className="hidden w-full text-sm md:table">
              <thead className="bg-surface-subtle text-left text-xs font-semibold text-ink-muted">
                <tr>
                  <th scope="col" className="px-6 py-3">Nomor tiket</th>
                  <th scope="col" className="px-3 py-3">Masalah</th>
                  <th scope="col" className="px-3 py-3">Status</th>
                  <th scope="col" className="px-3 py-3">Dikirim</th>
                  <th scope="col" className="px-6 py-3 text-right"><span className="sr-only">Aksi</span></th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {laporan.map((l) => (
                  <tr key={l.id} className="h-[52px] hover:bg-surface-subtle">
                    <td className="whitespace-nowrap px-6 py-3 font-semibold tabular-nums text-ink">{l.tiket}</td>
                    <td className="max-w-[360px] px-3 py-3">
                      <p className="truncate text-ink">{l.judul}</p>
                      <p className="text-xs text-ink-muted">{l.kategori.nama}</p>
                    </td>
                    <td className="px-3 py-3"><StatusBadge status={l.status} /></td>
                    <td className="whitespace-nowrap px-3 py-3 tabular-nums text-ink-muted">{formatTanggal(l.createdAt)}</td>
                    <td className="px-6 py-3 text-right">
                      <Link href={`/laporan/${l.tiket}`} className={buttonClass("ghost", "sm")}>
                        Lihat detail
                        <span className="sr-only"> {l.tiket}</span>
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>

            {/* Mobile: daftar kartu */}
            <ul className="divide-y divide-line md:hidden">
              {laporan.map((l) => (
                <li key={l.id}>
                  <Link href={`/laporan/${l.tiket}`} className="flex items-center gap-3 p-4 hover:bg-surface-subtle">
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="text-sm font-semibold tabular-nums text-ink">{l.tiket}</span>
                        <StatusBadge status={l.status} />
                      </div>
                      <p className="mt-1.5 truncate text-sm text-ink">{l.judul}</p>
                      <p className="mt-0.5 text-xs text-ink-muted">
                        {l.kategori.nama} · <span className="tabular-nums">{formatTanggal(l.createdAt)}</span>
                      </p>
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
