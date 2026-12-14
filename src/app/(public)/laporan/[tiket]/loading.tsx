import { Skeleton, SkeletonGroup } from "@/components/ui/Skeleton";

export default function Loading() {
  return (
    <SkeletonGroup label="Memuat detail laporan…">
      <Skeleton className="h-4 w-40" />
      <Skeleton className="mt-2 h-8 w-3/4" />
      <div className="mt-6 grid gap-6 lg:grid-cols-[minmax(0,1fr)_360px]">
        <div className="space-y-6">
          <Skeleton className="h-56 w-full rounded-card" />
          <Skeleton className="h-48 w-full rounded-card" />
        </div>
        <Skeleton className="h-72 w-full rounded-card" />
      </div>
    </SkeletonGroup>
  );
}
