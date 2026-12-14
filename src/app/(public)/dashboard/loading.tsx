import { Skeleton, SkeletonGroup } from "@/components/ui/Skeleton";

export default function Loading() {
  return (
    <SkeletonGroup label="Memuat dashboard…">
      <Skeleton className="h-6 w-44 rounded-full" />
      <Skeleton className="mt-3 h-8 w-64" />
      <Skeleton className="mt-6 h-[68px] w-full rounded-card" />
      <Skeleton className="mt-6 h-[380px] w-full rounded-card" />
      <div className="mt-6 grid gap-6 md:grid-cols-2">
        <Skeleton className="h-56 rounded-card" />
        <Skeleton className="h-56 rounded-card" />
      </div>
    </SkeletonGroup>
  );
}
