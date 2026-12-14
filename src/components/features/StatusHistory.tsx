import type { Peran, StatusLaporan } from "@prisma/client";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { formatTanggalJam } from "@/lib/format";

export type HistoryItem = {
  id: number;
  statusKe: StatusLaporan;
  catatan: string | null;
  createdAt: Date;
  /** Label peran yang sudah aman ditampilkan, mis. "Admin" atau "Petugas · Dinas PU". */
  aktor: string;
};

/** Label pelaku riwayat berbasis peran saja: tidak pernah nama pribadi. */
export function labelAktor(peran: Peran, instansi?: string | null): string {
  if (peran === "admin") return "Admin";
  if (peran === "petugas") return instansi ? `Petugas · ${instansi}` : "Petugas";
  return "Pelapor";
}

export function StatusHistory({ items }: { items: HistoryItem[] }) {
  return (
    <ol className="relative space-y-5 border-l border-line pl-5">
      {items.map((item, i) => (
        <li key={item.id} className="relative">
          <span
            aria-hidden
            className={`absolute -left-[26px] top-1.5 h-3 w-3 rounded-full border-2 border-surface ${
              i === items.length - 1 ? "bg-primary" : "bg-line-strong"
            }`}
          />
          <div className="flex flex-wrap items-center gap-2">
            <StatusBadge status={item.statusKe} />
            <span className="text-xs tabular-nums text-ink-muted">{formatTanggalJam(item.createdAt)} WIB</span>
          </div>
          <p className="mt-1 text-xs text-ink-muted">oleh {item.aktor}</p>
          {item.catatan && <p className="mt-1.5 whitespace-pre-line text-sm text-ink">{item.catatan}</p>}
        </li>
      ))}
    </ol>
  );
}
