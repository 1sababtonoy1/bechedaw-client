import { StatTilesSkeleton } from "@/components/dashboard/stat-tiles"
import { Skeleton } from "@/components/ui/skeleton"

export function OverviewSkeleton({ tiles = 4 }: { tiles?: number }) {
  return (
    <>
      <StatTilesSkeleton count={tiles} />
      <div className="grid gap-5 xl:grid-cols-[1.6fr_1fr]">
        <Skeleton className="h-80 rounded-xl" />
        <Skeleton className="h-80 rounded-xl" />
      </div>
    </>
  )
}
