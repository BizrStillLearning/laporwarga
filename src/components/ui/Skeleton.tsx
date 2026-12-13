/** Blok placeholder. Atur ukuran lewat className, mis. `h-4 w-32`. */
export function Skeleton({ className = "" }: { className?: string }) {
  return <div aria-hidden className={`animate-pulse rounded-md bg-line/70 ${className}`} />;
}

/** Bungkus sekelompok Skeleton agar pembaca layar tahu konten sedang dimuat. */
export function SkeletonGroup({ label = "Memuat data…", children }: { label?: string; children: React.ReactNode }) {
  return (
    <div role="status" aria-live="polite">
      <span className="sr-only">{label}</span>
      {children}
    </div>
  );
}
