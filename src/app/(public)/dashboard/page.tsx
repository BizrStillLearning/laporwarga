import type { Metadata } from "next";
import Link from "next/link";
import { BarChart3, Plus } from "lucide-react";
import { urutkanKategori } from "@/lib/kategori";
import { prisma } from "@/lib/prisma";
import { formatDurasiJam } from "@/lib/format";
import { buttonClass } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { EmptyState } from "@/components/ui/EmptyState";
import { STATUS_LABEL } from "@/components/ui/StatusBadge";
import { BarList } from "@/components/features/BarList";
import { SimulationBadge } from "@/components/features/SimulationBadge";
import { StatStrip } from "@/components/features/StatStrip";
import { PublicMapPanel } from "@/components/features/maps/PublicMaps";
import { STATUS_HEX } from "@/components/features/maps/status-hex";
import { getStatistikPublik, getTitikPeta } from "@/services/public.service";

export const metadata: Metadata = { title: "Dashboard Publik" };

const persen = (v: number | null) => (v === null ? "—" : `${v}%`);
const durasi = (v: number | null) => (v === null ? "—" : formatDurasiJam(v));

export default async function DashboardPage() {
  const [stat, titik, kategori] = await Promise.all([
    getStatistikPublik(),
    getTitikPeta(),
    prisma.kategori.findMany({ select: { id: true, nama: true } }).then(urutkanKategori),
  ]);

  const header = (
    <div>
      <SimulationBadge />
      <h1 className="mt-3 text-xl md:text-2xl">Dashboard Transparansi</h1>
      <p className="mt-1 text-sm text-ink-muted">
        Gambaran agregat laporan warga dan kinerja penanganan. Tidak ada data pribadi yang ditampilkan.
      </p>
    </div>
  );

  if (stat.total === 0) {
    return (
      <div>
        {header}
        <Card flush className="mt-6">
          <EmptyState
            icon={BarChart3}
            title="Belum ada data laporan"
            description="Statistik akan tampil setelah laporan pertama masuk."
            action={
              <Link href="/lapor" className={buttonClass("primary", "md", "w-full sm:w-auto")}>
                <Plus className="h-4 w-4" strokeWidth={1.75} aria-hidden />
                Buat Laporan
              </Link>
            }
          />
        </Card>
      </div>
    );
  }

  const terlambat = stat.instansi.reduce((a, i) => a + i.terlambat, 0);

  return (
    <div className="space-y-6">
      {header}

      <StatStrip
        items={[
          { label: "Total laporan", value: stat.total },
          { label: "Rasio selesai", value: persen(stat.rasioSelesai) },
          { label: "Rata-rata selesai", value: durasi(stat.rataJamSelesai) },
          { label: "Tepat waktu (SLA)", value: persen(stat.kepatuhanSla) },
          { label: "Lewat tenggat", value: terlambat, tone: "danger" },
        ]}
      />

      <Card title="Peta sebaran">
        <PublicMapPanel points={titik} kategori={kategori} />
      </Card>

      <div className="grid gap-6 md:grid-cols-2">
        <Card title="Per status">
          <BarList
            label="Jumlah laporan per status"
            items={(["diterima", "diverifikasi", "diproses", "selesai", "ditolak"] as const).map((s) => ({
              nama: STATUS_LABEL[s],
              jumlah: stat.perStatus[s],
              warna: STATUS_HEX[s],
            }))}
          />
        </Card>
        <Card title="Per kategori">
          <BarList label="Jumlah laporan per kategori" items={stat.perKategori} />
        </Card>
      </div>

      <Card flush title="Kinerja instansi" description="Diurutkan dari kepatuhan SLA tertinggi. Waktu dihitung sejak verifikasi." className="overflow-hidden">
        <table className="hidden w-full text-sm md:table">
          <thead className="bg-surface-subtle text-left text-xs font-semibold text-ink-muted">
            <tr>
              <th scope="col" className="px-6 py-3">#</th>
              <th scope="col" className="px-3 py-3">Instansi</th>
              <th scope="col" className="px-3 py-3 text-right">Ditugaskan</th>
              <th scope="col" className="px-3 py-3 text-right">Selesai</th>
              <th scope="col" className="px-3 py-3 text-right">Rata-rata</th>
              <th scope="col" className="px-3 py-3 text-right">Tepat waktu</th>
              <th scope="col" className="px-6 py-3 text-right">Lewat tenggat</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-line tabular-nums">
            {stat.instansi.map((i, n) => (
              <tr key={i.nama} className="h-[52px]">
                <td className="px-6 py-3 text-ink-muted">{n + 1}</td>
                <td className="px-3 py-3 text-ink">{i.nama}</td>
                <td className="px-3 py-3 text-right text-ink">{i.ditugaskan}</td>
                <td className="px-3 py-3 text-right text-ink">{i.selesai}</td>
                <td className="px-3 py-3 text-right text-ink">{durasi(i.rataJam)}</td>
                <td className="px-3 py-3 text-right font-semibold text-ink">{persen(i.tepatWaktu)}</td>
                <td className={`px-6 py-3 text-right ${i.terlambat > 0 ? "font-semibold text-danger" : "text-ink-muted"}`}>
                  {i.terlambat}
                </td>
              </tr>
            ))}
          </tbody>
        </table>

        <ul className="divide-y divide-line md:hidden">
          {stat.instansi.map((i, n) => (
            <li key={i.nama} className="p-4">
              <p className="text-sm font-medium text-ink">
                <span className="mr-1.5 tabular-nums text-ink-muted">{n + 1}.</span>
                {i.nama}
              </p>
              <dl className="mt-2 grid grid-cols-2 gap-x-3 gap-y-1 text-xs tabular-nums">
                <dt className="text-ink-muted">Ditugaskan / selesai</dt>
                <dd className="text-right text-ink">{i.ditugaskan} / {i.selesai}</dd>
                <dt className="text-ink-muted">Rata-rata</dt>
                <dd className="text-right text-ink">{durasi(i.rataJam)}</dd>
                <dt className="text-ink-muted">Tepat waktu</dt>
                <dd className="text-right font-semibold text-ink">{persen(i.tepatWaktu)}</dd>
                <dt className="text-ink-muted">Lewat tenggat</dt>
                <dd className={`text-right ${i.terlambat > 0 ? "font-semibold text-danger" : "text-ink"}`}>{i.terlambat}</dd>
              </dl>
            </li>
          ))}
        </ul>
      </Card>

      <p className="text-xs text-ink-muted">
        Target SLA (Tinggi 3 hari, Sedang 7 hari, Rendah 14 hari) adalah target desain prototipe, bukan janji layanan instansi nyata.
      </p>
    </div>
  );
}
