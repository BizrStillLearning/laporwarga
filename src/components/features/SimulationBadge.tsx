import { FlaskConical } from "lucide-react";

/** Penanda wajib di Beranda & Dashboard (CLAUDE.md): data di aplikasi ini simulasi. */
export function SimulationBadge({ className = "" }: { className?: string }) {
  return (
    <p
      className={`inline-flex items-center gap-1.5 rounded-full border border-line bg-surface px-3 py-1 text-xs font-medium text-ink-muted ${className}`}
    >
      <FlaskConical className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden />
      Prototipe · Data Simulasi
    </p>
  );
}
