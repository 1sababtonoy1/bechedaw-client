import Image from "next/image"
import Link from "next/link"
import { MapPinIcon } from "lucide-react"

import { PriceTag } from "@/components/brand/price-tag"
import { ConditionBadge } from "@/components/listings/condition-badge"
import { SaveButton } from "@/components/listings/save-button"
import { buttonVariants } from "@/components/ui/button"
import { Skeleton } from "@/components/ui/skeleton"
import type { ListingCard as Listing } from "@/lib/types"
import { cn } from "@/lib/utils"

export function ListingCard({ listing }: { listing: Listing }) {
  const href = `/listings/${listing._id}`
  return (
    <article className="group relative flex h-full flex-col overflow-hidden rounded-xl border bg-card">
      <div className="relative">
        <Link href={href} tabIndex={-1} aria-hidden>
          <div className="relative aspect-4/3 overflow-hidden bg-muted">
            <Image
              src={listing.image}
              alt=""
              fill
              sizes="(min-width: 1280px) 300px, (min-width: 768px) 33vw, (min-width: 480px) 50vw, 100vw"
              className="object-cover transition-transform duration-300 group-hover:scale-104"
            />
            {(listing.isReserved || listing.status === "sold") && (
              <span className="absolute inset-x-0 top-0 bg-ink/90 px-3 py-1.5 text-sm font-semibold text-ink-foreground">
                {listing.status === "sold"
                  ? "Sold"
                  : "A buyer is paying for this"}
              </span>
            )}
          </div>
        </Link>
        <PriceTag
          price={listing.price}
          className="absolute -bottom-4 left-3 origin-left text-xl transition-transform duration-300 group-hover:-rotate-3"
        />
        <SaveButton
          listingId={listing._id}
          title={listing.title}
          className="absolute right-3 -bottom-5 rounded-full"
        />
      </div>
      <div className="flex flex-1 flex-col gap-2 p-4 pt-8">
        <div className="flex items-center justify-between gap-2 text-sm text-muted-foreground">
          <span className="truncate">{listing.category?.name}</span>
          <ConditionBadge condition={listing.condition} />
        </div>
        <h3 className="line-clamp-1 text-lg leading-snug font-bold">
          <Link href={href} className="hover:underline">
            {listing.title}
          </Link>
        </h3>
        <p className="line-clamp-2 min-h-[2lh] text-sm text-muted-foreground">
          {listing.shortDescription}
        </p>
        <p className="flex items-center gap-1.5 text-sm">
          <MapPinIcon aria-hidden className="size-4 shrink-0" />
          <span className="truncate">{listing.location}</span>
        </p>
        <Link
          href={href}
          aria-label={`View details of ${listing.title}`}
          className={cn(buttonVariants({ variant: "secondary" }), "mt-auto")}
        >
          View details
        </Link>
      </div>
    </article>
  )
}

export function ListingCardSkeleton() {
  return (
    <div className="flex h-full flex-col overflow-hidden rounded-xl border">
      <Skeleton className="aspect-4/3 rounded-none" />
      <div className="space-y-3 p-4 pt-8">
        <Skeleton className="h-5 w-1/2" />
        <Skeleton className="h-6 w-4/5" />
        <Skeleton className="h-10" />
        <Skeleton className="h-5 w-3/5" />
        <Skeleton className="h-10" />
      </div>
    </div>
  )
}

const grid = "grid grid-cols-1 gap-5 min-[480px]:grid-cols-2 md:grid-cols-3"

export function ListingGrid({
  listings,
  className,
}: {
  listings: Listing[]
  className?: string
}) {
  return (
    <ul className={cn(grid, className)}>
      {listings.map((listing) => (
        <li key={listing._id}>
          <ListingCard listing={listing} />
        </li>
      ))}
    </ul>
  )
}

export function ListingGridSkeleton({
  count,
  className,
}: {
  count: number
  className?: string
}) {
  return (
    <div
      role="status"
      aria-label="Loading listings"
      className={cn(grid, className)}
    >
      {Array.from({ length: count }, (_, index) => (
        <ListingCardSkeleton key={index} />
      ))}
    </div>
  )
}
