import { Skeleton } from "@/components/ui/skeleton"

export default function Loading() {
  return (
    <div
      role="status"
      aria-label="Loading"
      className="mx-auto w-full max-w-7xl space-y-6 px-4 py-12 sm:px-6"
    >
      <Skeleton className="h-10 w-2/3 max-w-md" />
      <Skeleton className="h-6 w-full max-w-xl" />
      <Skeleton className="h-72 w-full rounded-xl" />
    </div>
  )
}
