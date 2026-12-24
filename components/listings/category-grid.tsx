"use client"

import { useQuery } from "@tanstack/react-query"
import { ShapesIcon } from "lucide-react"

import {
  CategoryCard,
  CategoryCardSkeleton,
} from "@/components/listings/category-card"
import { EmptyState } from "@/components/shared/empty-state"
import { LoadError } from "@/components/shared/load-error"
import { categoriesQuery } from "@/lib/queries"
import { cn } from "@/lib/utils"

export function CategoryGrid({
  limit,
  withDescription,
  className,
}: {
  limit?: number
  withDescription?: boolean
  className: string
}) {
  const { data, error, isPending, refetch } = useQuery(categoriesQuery)

  if (error) {
    return (
      <LoadError
        title="Categories did not load"
        error={error}
        onRetry={refetch}
      />
    )
  }
  if (data?.length === 0) {
    return (
      <EmptyState
        icon={ShapesIcon}
        title="No categories yet"
        description="Categories appear here once an admin adds them."
      />
    )
  }
  return (
    <ul className={cn("grid gap-5", className)}>
      {isPending
        ? Array.from({ length: limit ?? 6 }, (_, index) => (
            <li key={index}>
              <CategoryCardSkeleton />
            </li>
          ))
        : data.slice(0, limit).map((category) => (
            <li key={category._id}>
              <CategoryCard
                category={category}
                withDescription={withDescription}
              />
            </li>
          ))}
    </ul>
  )
}
