import Link from "next/link"

import { Skeleton } from "@/components/ui/skeleton"

export type Stat = {
  label: string
  value: string
  detail?: string
  href?: string
}

// One bordered strip instead of loose cards: the numbers belong together.
const grid =
  "mb-6 grid gap-px overflow-hidden rounded-xl border bg-border grid-cols-2"

export function StatTiles({ stats }: { stats: Stat[] }) {
  return (
    <dl
      className={`${grid} ${stats.length % 3 === 0 ? "lg:grid-cols-3" : "lg:grid-cols-4"}`}
    >
      {stats.map(({ label, value, detail, href }) => (
        <div
          key={label}
          className="relative flex flex-col bg-card p-4 has-[a:hover]:bg-muted sm:p-5"
        >
          <dt className="text-sm text-muted-foreground">
            {href ? (
              <Link
                href={href}
                className="outline-none after:absolute after:inset-0 focus-visible:after:ring-3 focus-visible:after:ring-ring focus-visible:after:ring-inset"
              >
                {label}
              </Link>
            ) : (
              label
            )}
          </dt>
          <dd className="mt-1 text-2xl leading-tight font-bold sm:text-3xl">
            {value}
          </dd>
          {detail && (
            <dd className="mt-1 text-sm text-muted-foreground">{detail}</dd>
          )}
        </div>
      ))}
    </dl>
  )
}

export function StatTilesSkeleton({ count = 4 }: { count?: number }) {
  return (
    <div
      role="status"
      aria-label="Loading numbers"
      className={`${grid} ${count % 3 === 0 ? "lg:grid-cols-3" : "lg:grid-cols-4"}`}
    >
      {Array.from({ length: count }, (_, index) => (
        <div key={index} className="space-y-2 bg-card p-5">
          <Skeleton className="h-4 w-24" />
          <Skeleton className="h-8 w-20" />
        </div>
      ))}
    </div>
  )
}
