"use client"

import Link from "next/link"
import { useQuery } from "@tanstack/react-query"
import { HeartIcon } from "lucide-react"

import {
  ListingGrid,
  ListingGridSkeleton,
} from "@/components/listings/listing-card"
import { EmptyState } from "@/components/shared/empty-state"
import { LoadError } from "@/components/shared/load-error"
import { buttonVariants } from "@/components/ui/button"
import { api } from "@/lib/api"
import type { ListingCard } from "@/lib/types"

export function Wishlist() {
  const { data, error, isPending, refetch } = useQuery({
    queryKey: ["wishlist"],
    queryFn: async () => (await api<ListingCard[]>("/wishlist")).data,
  })
  if (isPending)
    return <ListingGridSkeleton count={3} className="2xl:grid-cols-4" />
  if (error) {
    return (
      <LoadError
        title="Your wishlist did not load"
        error={error}
        onRetry={refetch}
      />
    )
  }
  if (!data.length) {
    return (
      <EmptyState
        icon={HeartIcon}
        title="Nothing saved yet"
        description="Tap the heart on a listing to keep it here. We tell you when its price drops."
      >
        <Link href="/listings" className={buttonVariants()}>
          Browse listings
        </Link>
      </EmptyState>
    )
  }
  return <ListingGrid listings={data} className="2xl:grid-cols-4" />
}
