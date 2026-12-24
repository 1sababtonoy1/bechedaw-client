"use client"

import { keepPreviousData, useQuery } from "@tanstack/react-query"
import { StarIcon } from "lucide-react"

import { EmptyState } from "@/components/shared/empty-state"
import { LoadError } from "@/components/shared/load-error"
import { Pagination } from "@/components/shared/pagination"
import { Rating } from "@/components/shared/rating"
import { Skeleton } from "@/components/ui/skeleton"
import { useQueryParams } from "@/hooks/use-query-params"
import { api, type PageMeta } from "@/lib/api"
import { formatDate } from "@/lib/format"
import type { SellerReview } from "@/lib/types"

type Review = SellerReview & {
  seller?: { name: string; businessName?: string }
}

// Reviews this account wrote, or reviews buyers wrote about this seller.
export function ReviewList({ sellerId }: { sellerId?: string }) {
  const { values, hrefForPage } = useQueryParams()
  const { data, error, isPending, refetch } = useQuery({
    queryKey: ["reviews", sellerId ?? "mine", values],
    queryFn: () =>
      api<Review[], PageMeta>(
        sellerId ? `/reviews/seller/${sellerId}` : "/reviews/me",
        { query: values }
      ),
    placeholderData: keepPreviousData,
  })

  if (isPending) {
    return (
      <div role="status" aria-label="Loading reviews" className="space-y-3">
        {[0, 1, 2].map((index) => (
          <Skeleton key={index} className="h-28 rounded-xl" />
        ))}
      </div>
    )
  }
  if (error) {
    return (
      <LoadError title="Reviews did not load" error={error} onRetry={refetch} />
    )
  }
  if (!data.data.length) {
    return (
      <EmptyState
        icon={StarIcon}
        title="No reviews yet"
        description={
          sellerId
            ? "Buyers can review you after their order is delivered."
            : "After an order is delivered, open it and leave a review."
        }
      />
    )
  }
  return (
    <div className="space-y-5">
      <ul className="space-y-3">
        {data.data.map((review) => (
          <li
            key={review._id}
            className="space-y-2 rounded-xl border bg-card p-5"
          >
            <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
              <Rating value={review.rating} />
              <span className="text-sm text-muted-foreground">
                {formatDate(review.createdAt)}
              </span>
            </div>
            <p>{review.comment}</p>
            <p className="text-sm text-muted-foreground">
              {sellerId
                ? `${review.reviewer?.name ?? "Former member"} bought ${review.listing?.title}`
                : `${review.listing?.title}, sold by ${review.seller?.businessName || review.seller?.name}`}
            </p>
          </li>
        ))}
      </ul>
      <Pagination
        page={data.meta.page}
        totalPages={data.meta.totalPages}
        hrefFor={hrefForPage}
      />
    </div>
  )
}
