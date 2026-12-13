import type { Prioritas } from "@prisma/client";
import { SignalHigh, SignalLow, SignalMedium, type LucideIcon } from "lucide-react";

// Bentuk kotak + ikon sinyal agar tidak tertukar dengan StatusBadge (kapsul + dot).
const PRIORITAS: Record<Prioritas, { label: string; cls: string; Icon: LucideIcon }> = {
  rendah: { label: "Rendah", cls: "bg-status-diterima-bg text-status-diterima-fg", Icon: SignalLow },
  sedang: { label: "Sedang", cls: "bg-status-diproses-bg text-status-diproses-fg", Icon: SignalMedium },
  tinggi: { label: "Tinggi", cls: "bg-status-ditolak-bg text-status-ditolak-fg", Icon: SignalHigh },
};

export function PriorityBadge({ prioritas, className = "" }: { prioritas: Prioritas | null; className?: string }) {
  if (!prioritas) {
    return <span className={`text-sm text-ink-muted ${className}`}>Belum ditentukan</span>;
  }
  const { label, cls, Icon } = PRIORITAS[prioritas];
  return (
    <span
      className={`inline-flex items-center gap-1 whitespace-nowrap rounded-md px-2 py-1 text-sm font-medium ${cls} ${className}`}
    >
      <Icon className="h-4 w-4" strokeWidth={1.75} aria-hidden />
      <span>
        <span className="sr-only">Prioritas </span>
        {label}
      </span>
    </span>
  );
}
