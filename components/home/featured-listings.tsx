"use client"

import Link from "next/link"
import { useQuery } from "@tanstack/react-query"
import { PackageOpenIcon } from "lucide-react"

import {
  ListingGrid,
  ListingGridSkeleton,
} from "@/components/listings/listing-card"
import { EmptyState } from "@/components/shared/empty-state"
import { LoadError } from "@/components/shared/load-error"
import { Section } from "@/components/shared/section"
import { buttonVariants } from "@/components/ui/button"
import { featuredQuery } from "@/lib/queries"

const columns = "xl:grid-cols-4"

export function FeaturedListings() {
  const { data, error, isPending, refetch } = useQuery(featuredQuery)

  return (
    <Section
      title="Featured listings"
      description="Picked by our team from everything on sale right now."
      action={
        <Link
          href="/listings"
          className={buttonVariants({ variant: "outline" })}
        >
          See all listings
        </Link>
      }
    >
      {isPending ? (
        <ListingGridSkeleton count={8} className={columns} />
      ) : error ? (
        <LoadError
          title="Featured listings did not load"
          error={error}
          onRetry={refetch}
        />
      ) : data.length ? (
        <ListingGrid listings={data} className={columns} />
      ) : (
        <EmptyState
          icon={PackageOpenIcon}
          title="Nothing is featured today"
          description="There is still plenty on sale. Browse all listings to see it."
        />
      )}
    </Section>
  )
}
