import { Skeleton, SkeletonGroup } from "@/components/ui/Skeleton";

/** Skeleton halaman daftar: judul, strip metrik opsional, baris tabel/kartu. */
export function ListSkeleton({ withStats = false }: { withStats?: boolean }) {
  return (
    <SkeletonGroup label="Memuat data…">
      <Skeleton className="h-8 w-48" />
      <Skeleton className="mt-2 h-4 w-64 max-w-full" />
      {withStats && <Skeleton className="mt-6 h-[68px] w-full rounded-card" />}
      <div className="mt-6 divide-y divide-line rounded-card border border-line bg-surface">
        {Array.from({ length: 4 }, (_, i) => (
          <div key={i} className="flex items-center gap-4 p-4 md:px-6">
            <Skeleton className="h-4 w-32" />
            <Skeleton className="h-4 flex-1" />
            <Skeleton className="h-6 w-24 rounded-full" />
          </div>
        ))}
      </div>
    </SkeletonGroup>
  );
}
