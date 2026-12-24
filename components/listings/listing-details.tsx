"use client"

import { useEffect } from "react"
import Link from "next/link"
import { useQuery } from "@tanstack/react-query"
import { EyeIcon, MapPinIcon, ShieldCheckIcon } from "lucide-react"

import { PriceTag } from "@/components/brand/price-tag"
import { ConditionBadge } from "@/components/listings/condition-badge"
import { ListingGallery } from "@/components/listings/listing-gallery"
import { ListingGrid } from "@/components/listings/listing-card"
import { SaveButton } from "@/components/listings/save-button"
import { EmptyState } from "@/components/shared/empty-state"
import { LoadError } from "@/components/shared/load-error"
import { Rating } from "@/components/shared/rating"
import { UserAvatar } from "@/components/shared/user-avatar"
import { Button, buttonVariants } from "@/components/ui/button"
import { Skeleton } from "@/components/ui/skeleton"
import { api, ApiError } from "@/lib/api"
import { useSession } from "@/lib/auth-client"
import { conditionInfo } from "@/lib/conditions"
import { formatDate } from "@/lib/format"
import { listingQuery, listingsQuery, sellerReviewsQuery } from "@/lib/queries"
import type { ListingDetails as Listing } from "@/lib/types"
import { cn } from "@/lib/utils"

// One view per listing and browser session, however often the page reloads.
function useCountView(id: string) {
  useEffect(() => {
    const key = `viewed-${id}`
    if (sessionStorage.getItem(key)) return
    sessionStorage.setItem(key, "1")
    // A missed count is not worth telling anyone about.
    api(`/listings/${id}/views`, { method: "POST", auth: false }).catch(
      () => undefined
    )
  }, [id])
}

function BuyBox({ listing }: { listing: Listing }) {
  const { data: session } = useSession()
  const wide = cn(buttonVariants({ size: "lg" }), "w-full")

  if (listing.status === "sold") {
    return (
      <p className="rounded-lg bg-muted p-4 font-semibold">
        This item is sold. Look below for something similar.
      </p>
    )
  }
  if (session?.user.id === listing.sellerId) {
    return (
      <Link
        href={`/dashboard/seller/listings/${listing._id}/edit`}
        className={wide}
      >
        Edit your listing
      </Link>
    )
  }
  if (session?.user.role === "admin") {
    return (
      <p className="rounded-lg bg-muted p-4">
        Admin accounts cannot buy. Use a buyer account to order.
      </p>
    )
  }
  return (
    <div className="space-y-3">
      {listing.isReserved ? (
        <>
          <Button size="lg" className="w-full" disabled>
            Buy Now
          </Button>
          <p className="text-sm text-muted-foreground">
            A buyer is paying for this item. If they do not finish within about
            30 minutes, it becomes available again. If that buyer is you,
            continue from{" "}
            <Link
              href={`/checkout/${listing._id}`}
              className="font-semibold text-primary underline underline-offset-4"
            >
              your checkout
            </Link>
            .
          </p>
        </>
      ) : (
        <Link href={`/checkout/${listing._id}`} className={wide}>
          Buy Now
        </Link>
      )}
      <SaveButton
        listingId={listing._id}
        title={listing.title}
        withLabel
        className="w-full"
      />
      <p className="flex items-center gap-2 text-sm text-muted-foreground">
        <ShieldCheckIcon aria-hidden className="size-4 shrink-0" />
        Secure card payment. Refund requests until 7 days after delivery.
      </p>
    </div>
  )
}

function SellerCard({ seller }: { seller: Listing["seller"] }) {
  const name = seller.businessName || seller.name
  return (
    <div className="space-y-3 rounded-xl border p-5">
      <h2 className="text-lg font-bold">Seller</h2>
      <div className="flex items-center gap-3">
        <UserAvatar name={name} image={seller.profileImage} size="lg" />
        <div className="min-w-0">
          <p className="truncate font-semibold">{name}</p>
          <p className="text-sm text-muted-foreground">
            Member since {formatDate(seller.memberSince)}
          </p>
        </div>
      </div>
      {seller.rating ? (
        <p className="flex flex-wrap items-center gap-2">
          <Rating value={seller.rating} />
          <span className="font-semibold">{seller.rating}</span>
          <span className="text-muted-foreground">
            from {seller.reviewCount}{" "}
            {seller.reviewCount === 1 ? "review" : "reviews"}
          </span>
        </p>
      ) : (
        <p className="text-muted-foreground">No reviews yet</p>
      )}
    </div>
  )
}

function SellerReviews({ sellerId }: { sellerId: string }) {
  const { data } = useQuery(sellerReviewsQuery(sellerId))
  if (!data?.data.length) return null
  return (
    <section>
      <h2 className="mb-4 text-2xl font-extrabold">Reviews of this seller</h2>
      <ul className="divide-y border-y">
        {data.data.map((review) => (
          <li key={review._id} className="space-y-1.5 py-4">
            <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
              <Rating value={review.rating} />
              <span className="font-semibold">
                {review.reviewer?.name ?? "Former member"}
              </span>
              <span className="text-sm text-muted-foreground">
                {formatDate(review.createdAt)}
              </span>
            </div>
            <p>{review.comment}</p>
            <p className="text-sm text-muted-foreground">
              Bought {review.listing?.title}
            </p>
          </li>
        ))}
      </ul>
    </section>
  )
}

function SimilarListings({ listing }: { listing: Listing }) {
  const { data } = useQuery(
    listingsQuery({ category: listing.category?._id, limit: "5" })
  )
  const others = data?.data.filter(({ _id }) => _id !== listing._id).slice(0, 4)
  if (!others?.length) return null
  return (
    <section>
      <h2 className="mb-6 text-2xl font-extrabold">
        More in {listing.category?.name}
      </h2>
      <ListingGrid listings={others} className="xl:grid-cols-4" />
    </section>
  )
}

function DetailsSkeleton() {
  return (
    <div
      role="status"
      aria-label="Loading listing"
      className="grid gap-8 lg:grid-cols-[1.6fr_1fr] lg:gap-12"
    >
      <Skeleton className="aspect-4/3 rounded-xl" />
      <div className="space-y-4">
        <Skeleton className="h-6 w-24" />
        <Skeleton className="h-12" />
        <Skeleton className="h-10 w-40" />
        <Skeleton className="h-12" />
        <Skeleton className="h-12" />
        <Skeleton className="h-36 rounded-xl" />
      </div>
    </div>
  )
}

export function ListingDetails({ id }: { id: string }) {
  const {
    data: listing,
    error,
    isPending,
    refetch,
  } = useQuery(listingQuery(id))
  useCountView(id)

  if (isPending) return <DetailsSkeleton />
  if (error) {
    return error instanceof ApiError && error.status === 404 ? (
      <EmptyState
        icon={EyeIcon}
        title="This listing is not available"
        description="The seller may have paused or removed it."
      >
        <Link href="/listings" className={buttonVariants()}>
          Browse listings
        </Link>
      </EmptyState>
    ) : (
      <LoadError
        title="The listing did not load"
        error={error}
        onRetry={refetch}
      />
    )
  }

  return (
    <div className="space-y-14">
      <div className="grid gap-8 lg:grid-cols-[1.6fr_1fr] lg:gap-12">
        <div className="min-w-0 space-y-8">
          <ListingGallery images={listing.images} title={listing.title} />
          <section className="hidden space-y-3 lg:block">
            <Description listing={listing} />
          </section>
        </div>
        <div className="space-y-6">
          <div className="space-y-4">
            <div className="flex flex-wrap items-center gap-3">
              <ConditionBadge condition={listing.condition} />
              {listing.category && (
                <Link
                  href={`/categories/${listing.category._id}`}
                  className="text-muted-foreground underline-offset-4 hover:underline"
                >
                  {listing.category.name}
                </Link>
              )}
            </div>
            <h1 className="text-3xl leading-tight font-extrabold font-stretch-115% sm:text-4xl">
              {listing.title}
            </h1>
            <PriceTag price={listing.price} className="text-4xl" />
            <ul className="space-y-1.5 text-muted-foreground">
              <li className="flex items-center gap-2">
                <MapPinIcon aria-hidden className="size-4" />
                {listing.location}
              </li>
              <li className="flex items-center gap-2">
                <EyeIcon aria-hidden className="size-4" />
                {listing.views} {listing.views === 1 ? "view" : "views"}, listed{" "}
                {formatDate(listing.createdAt)}
              </li>
            </ul>
          </div>
          <BuyBox listing={listing} />
          <SellerCard seller={listing.seller} />
        </div>
        <section className="space-y-3 lg:hidden">
          <Description listing={listing} />
        </section>
      </div>
      <SellerReviews sellerId={listing.sellerId} />
      <SimilarListings listing={listing} />
    </div>
  )
}

function Description({ listing }: { listing: Listing }) {
  const { label, meaning } = conditionInfo[listing.condition]
  return (
    <>
      <h2 className="text-2xl font-extrabold">About this item</h2>
      <p className="max-w-prose text-lg leading-relaxed whitespace-pre-line">
        {listing.description}
      </p>
      <p className="text-muted-foreground">
        Condition: <span className="font-semibold">{label}</span>. {meaning}
      </p>
    </>
  )
}
