/** Strip metrik ringkas (bukan kumpulan kartu): angka tabular + label pendek. */
export function StatStrip({ items }: { items: { label: string; value: number | string; tone?: "default" | "danger" }[] }) {
  return (
    // gap-px di atas latar border = garis pemisah tipis di semua breakpoint.
    <dl className="grid grid-cols-2 gap-px overflow-hidden rounded-card border border-line bg-line shadow-card lg:grid-flow-col lg:grid-cols-none lg:auto-cols-fr">
      {items.map((item) => (
        <div
          key={item.label}
          className="bg-surface px-4 py-3 [&:last-child:nth-child(odd)]:col-span-2 lg:[&:last-child:nth-child(odd)]:col-span-1"
        >
          <dt className="text-xs text-ink-muted">{item.label}</dt>
          <dd
            className={`mt-0.5 font-heading text-xl font-semibold tabular-nums ${
              item.tone === "danger" && Number(item.value) > 0 ? "text-danger" : "text-ink"
            }`}
          >
            {item.value}
          </dd>
        </div>
      ))}
    </dl>
  );
}
