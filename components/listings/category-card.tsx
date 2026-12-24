import Image from "next/image"
import Link from "next/link"

import { Skeleton } from "@/components/ui/skeleton"
import type { Category } from "@/lib/types"
import { cn } from "@/lib/utils"

const countLabel = (count = 0) =>
  count === 0 ? "Nothing on sale yet" : `${count} on sale`

export function CategoryCard({
  category,
  withDescription = false,
}: {
  category: Category
  withDescription?: boolean
}) {
  return (
    <Link
      href={`/categories/${category._id}`}
      className="group flex h-full flex-col overflow-hidden rounded-xl border bg-card outline-none hover:border-foreground focus-visible:ring-3 focus-visible:ring-ring/50"
    >
      <span className="relative block aspect-4/3 overflow-hidden bg-muted">
        <Image
          src={category.image}
          alt=""
          fill
          sizes="(min-width: 1024px) 400px, 50vw"
          className="object-cover transition-transform duration-300 group-hover:scale-104"
        />
      </span>
      <span className="flex flex-1 flex-col gap-0.5 p-4">
        <span
          className={cn(
            "truncate font-bold",
            withDescription ? "text-xl" : "text-lg"
          )}
        >
          {category.name}
        </span>
        {withDescription && (
          <span className="line-clamp-2 text-muted-foreground">
            {category.description}
          </span>
        )}
        <span className="mt-auto pt-1 text-sm font-medium">
          {countLabel(category.listingCount)}
        </span>
      </span>
    </Link>
  )
}

export function CategoryCardSkeleton() {
  return (
    <div className="overflow-hidden rounded-xl border">
      <Skeleton className="aspect-4/3 rounded-none" />
      <div className="space-y-2 p-4">
        <Skeleton className="h-6 w-2/3" />
        <Skeleton className="h-4 w-1/2" />
      </div>
    </div>
  )
}
