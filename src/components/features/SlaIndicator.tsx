import type { StatusLaporan } from "@prisma/client";
import { AlarmClock, Clock } from "lucide-react";

const JAM_MS = 60 * 60 * 1000;
export const TARGET_VERIFIKASI_JAM = 24; // PRD 8.6: verifikasi maks 1x24 jam

/** Tenggat yang berlaku: verifikasi 24 jam untuk Diterima, slaTenggat untuk Diverifikasi/Diproses. */
export function tenggatAktif(l: { status: StatusLaporan; createdAt: Date; slaTenggat: Date | null }): Date | null {
  if (l.status === "diterima") return new Date(l.createdAt.getTime() + TARGET_VERIFIKASI_JAM * JAM_MS);
  if (l.status === "diverifikasi" || l.status === "diproses") return l.slaTenggat;
  return null;
}

export function isTerlambat(l: Parameters<typeof tenggatAktif>[0], now = new Date()): boolean {
  const t = tenggatAktif(l);
  return t !== null && t.getTime() < now.getTime();
}

function durasi(ms: number): string {
  const jam = Math.floor(ms / JAM_MS);
  return jam >= 24 ? `${Math.floor(jam / 24)} hari` : `${Math.max(jam, 1)} jam`;
}

/** Penanda SLA. Tidak mengubah status (PRD 8.6 poin 5). */
export function SlaIndicator({
  laporan,
  now = new Date(),
}: {
  laporan: Parameters<typeof tenggatAktif>[0];
  now?: Date;
}) {
  const tenggat = tenggatAktif(laporan);
  if (!tenggat) return <span className="text-sm text-ink-muted">—</span>;

  const sisa = tenggat.getTime() - now.getTime();
  const label = laporan.status === "diterima" ? "verifikasi" : "SLA";

  if (sisa < 0) {
    return (
      <span className="inline-flex items-center gap-1 whitespace-nowrap rounded-md bg-danger-soft px-2 py-1 text-sm font-medium tabular-nums text-danger-ink">
        <AlarmClock className="h-4 w-4" strokeWidth={1.75} aria-hidden />
        Terlambat {durasi(-sisa)}
        <span className="sr-only"> dari target {label}</span>
      </span>
    );
  }
  const mepet = sisa < 24 * JAM_MS;
  return (
    <span
      className={`inline-flex items-center gap-1 whitespace-nowrap text-sm tabular-nums ${
        mepet ? "font-medium text-status-diproses-fg" : "text-ink-muted"
      }`}
    >
      <Clock className="h-4 w-4" strokeWidth={1.75} aria-hidden />
      Sisa {durasi(sisa)}
      <span className="sr-only"> menuju target {label}</span>
    </span>
  );
}
