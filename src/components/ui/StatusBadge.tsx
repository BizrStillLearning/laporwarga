import type { StatusLaporan } from "@prisma/client";

// Kelas ditulis literal agar terdeteksi Tailwind JIT.
const STATUS: Record<StatusLaporan, { label: string; badge: string; dot: string }> = {
  diterima: { label: "Diterima", badge: "bg-status-diterima-bg text-status-diterima-fg", dot: "bg-status-diterima-dot" },
  diverifikasi: { label: "Diverifikasi", badge: "bg-status-diverifikasi-bg text-status-diverifikasi-fg", dot: "bg-status-diverifikasi-dot" },
  diproses: { label: "Diproses", badge: "bg-status-diproses-bg text-status-diproses-fg", dot: "bg-status-diproses-dot" },
  selesai: { label: "Selesai", badge: "bg-status-selesai-bg text-status-selesai-fg", dot: "bg-status-selesai-dot" },
  ditolak: { label: "Ditolak", badge: "bg-status-ditolak-bg text-status-ditolak-fg", dot: "bg-status-ditolak-dot" },
};

export const STATUS_LABEL: Record<StatusLaporan, string> = Object.fromEntries(
  Object.entries(STATUS).map(([k, v]) => [k, v.label]),
) as Record<StatusLaporan, string>;

export function StatusBadge({ status, className = "" }: { status: StatusLaporan; className?: string }) {
  const s = STATUS[status];
  return (
    <span
      className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-full px-2.5 py-1 text-sm font-medium ${s.badge} ${className}`}
    >
      <span className={`h-2 w-2 shrink-0 rounded-full ${s.dot}`} aria-hidden />
      {s.label}
    </span>
  );
}
