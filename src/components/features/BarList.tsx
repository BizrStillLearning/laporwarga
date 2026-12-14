/** Distribusi horizontal berbasis CSS: dirender server, terbaca screen reader, aman di 360px. */
export function BarList({
  items,
  label,
}: {
  items: { nama: string; jumlah: number; warna?: string }[];
  label: string;
}) {
  const max = Math.max(1, ...items.map((i) => i.jumlah));
  const total = items.reduce((a, i) => a + i.jumlah, 0);
  return (
    <ul aria-label={label} className="space-y-3">
      {items.map((i) => (
        <li key={i.nama}>
          <div className="flex items-baseline justify-between gap-3 text-sm">
            <span className="min-w-0 truncate text-ink">{i.nama}</span>
            <span className="shrink-0 tabular-nums text-ink">
              {i.jumlah}
              <span className="ml-1.5 text-xs text-ink-muted">
                {total > 0 ? `${Math.round((i.jumlah / total) * 100)}%` : "0%"}
              </span>
            </span>
          </div>
          <div className="mt-1.5 h-2 overflow-hidden rounded-full bg-surface-subtle" aria-hidden>
            <div
              className="h-full rounded-full"
              style={{ width: `${(i.jumlah / max) * 100}%`, backgroundColor: i.warna ?? "#14A3C7" }}
            />
          </div>
        </li>
      ))}
    </ul>
  );
}
