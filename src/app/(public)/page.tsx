import Link from "next/link";
import { ArrowRight, CheckCircle2, Plus } from "lucide-react";
import { formatDurasiJam, formatTanggal } from "@/lib/format";
import { buttonClass } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { EmptyState } from "@/components/ui/EmptyState";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { LacakForm } from "@/components/features/LacakForm";
import { SimulationBadge } from "@/components/features/SimulationBadge";
import { StatStrip } from "@/components/features/StatStrip";
import { getLaporanSelesaiTerbaru, getStatistikPublik } from "@/services/public.service";

export default async function BerandaPage() {
  const [stat, terbaru] = await Promise.all([getStatistikPublik(), getLaporanSelesaiTerbaru(6)]);
  const ditangani = stat.perStatus.diverifikasi + stat.perStatus.diproses;

  return (
    <div className="space-y-10 md:space-y-14">
      <section className="grid gap-8 md:grid-cols-[minmax(0,1fr)_400px] md:items-center">
        <div>
          <SimulationBadge />
          <h1 className="mt-4 text-2xl font-bold leading-tight md:text-[40px] md:leading-[48px]">
            Laporkan masalah fasilitas umum, pantau sampai selesai.
          </h1>
          <p className="mt-3 max-w-xl text-base text-ink-muted">
            Jalan rusak, sampah menumpuk, atau lampu jalan mati? Kirim laporan dengan foto dan titik lokasi. Setiap
            perubahan status tercatat dan bisa dilihat siapa saja.
          </p>
          <div className="mt-6 flex flex-col gap-2 sm:flex-row">
            <Link href="/lapor" className={buttonClass("primary", "lg", "w-full sm:w-auto")}>
              <Plus className="h-4 w-4" strokeWidth={1.75} aria-hidden />
              Buat Laporan
            </Link>
            <Link href="/dashboard" className={buttonClass("secondary", "lg", "w-full sm:w-auto")}>
              Lihat Dashboard
            </Link>
          </div>
        </div>
        <Card>
          <LacakForm />
        </Card>
      </section>

      <section aria-labelledby="ringkasan">
        <h2 id="ringkasan" className="text-lg">Ringkasan penanganan</h2>
        <div className="mt-3">
          <StatStrip
            items={[
              { label: "Total laporan", value: stat.total },
              { label: "Sedang ditangani", value: ditangani },
              { label: "Selesai", value: stat.perStatus.selesai },
              { label: "Rasio selesai", value: stat.rasioSelesai === null ? "—" : `${stat.rasioSelesai}%` },
              { label: "Rata-rata selesai", value: stat.rataJamSelesai === null ? "—" : formatDurasiJam(stat.rataJamSelesai) },
            ]}
          />
        </div>
      </section>

      <section aria-labelledby="terbaru">
        <div className="flex items-end justify-between gap-3">
          <h2 id="terbaru" className="text-lg">Baru diselesaikan</h2>
          <Link href="/dashboard" className="inline-flex min-h-[44px] items-center gap-1 text-sm font-medium text-primary hover:underline">
            Semua di dashboard
            <ArrowRight className="h-4 w-4" strokeWidth={1.75} aria-hidden />
          </Link>
        </div>
        <Card flush className="mt-3 overflow-hidden">
          {terbaru.length === 0 ? (
            <EmptyState
              icon={CheckCircle2}
              title="Belum ada laporan selesai"
              description="Laporan yang sudah ditangani petugas akan muncul di sini beserta bukti penyelesaiannya."
            />
          ) : (
            <ul className="divide-y divide-line">
              {terbaru.map((l) => (
                <li key={l.tiket}>
                  <Link
                    href={`/laporan/${l.tiket}`}
                    className="flex flex-col gap-1 p-4 hover:bg-surface-subtle sm:flex-row sm:items-center sm:gap-4 md:px-6"
                  >
                    <span className="text-sm font-semibold tabular-nums text-ink sm:w-40 sm:shrink-0">{l.tiket}</span>
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-sm text-ink">{l.judul}</span>
                      <span className="block text-xs text-ink-muted">{l.kategori}</span>
                    </span>
                    <span className="flex items-center gap-3">
                      <StatusBadge status={l.status} />
                      {l.selesaiAt && <span className="text-xs tabular-nums text-ink-muted">{formatTanggal(l.selesaiAt)}</span>}
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </Card>
      </section>
    </div>
  );
}
