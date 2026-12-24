"use client"

import { useState } from "react"
import { keepPreviousData, useQuery } from "@tanstack/react-query"
import { StarIcon } from "lucide-react"

import { DataTable, type Column } from "@/components/dashboard/data-table"
import {
  FilterSelect,
  SearchField,
  Toolbar,
} from "@/components/dashboard/toolbar"
import { ConfirmDialog } from "@/components/shared/confirm-dialog"
import { Rating } from "@/components/shared/rating"
import { Button } from "@/components/ui/button"
import { useAction } from "@/hooks/use-action"
import { useQueryParams } from "@/hooks/use-query-params"
import { api, type PageMeta } from "@/lib/api"
import { formatDate } from "@/lib/format"
import type { Person, SellerReview } from "@/lib/types"

type Review = SellerReview & { seller?: Person }

export function AdminReviews() {
  const { values, set, hrefForPage } = useQueryParams("search", "rating")
  const [toRemove, setToRemove] = useState<Review | null>(null)
  const query = useQuery({
    queryKey: ["reviews", "admin", values],
    queryFn: () => api<Review[], PageMeta>("/admin/reviews", { query: values }),
    placeholderData: keepPreviousData,
  })
  const remove = useAction(
    (id: string) => api(`/admin/reviews/${id}`, { method: "DELETE" }),
    {
      reload: [["reviews"], ["analytics"], ["orders"]],
      onDone: () => setToRemove(null),
    }
  )

  const columns: Column<Review>[] = [
    {
      header: "Review",
      isTitle: true,
      cell: ({ rating, comment }) => (
        <span className="space-y-1">
          <Rating value={rating} />
          <span className="block">{comment}</span>
        </span>
      ),
    },
    { header: "Item", cell: ({ listing }) => listing?.title },
    {
      header: "Buyer",
      cell: ({ reviewer }) => reviewer?.name ?? "Former member",
    },
    {
      header: "Seller",
      cell: ({ seller }) => seller?.businessName || seller?.name,
    },
    { header: "Date", cell: ({ createdAt }) => formatDate(createdAt) },
    {
      header: "Actions",
      isActions: true,
      align: "right",
      cell: (review) => (
        <Button
          size="sm"
          variant="destructive"
          aria-label={`Remove the review by ${review.reviewer?.name ?? "a former member"}`}
          onClick={() => setToRemove(review)}
        >
          Remove
        </Button>
      ),
    },
  ]

  return (
    <>
      <Toolbar>
        <SearchField
          label="Search in comments"
          value={values.search}
          onSearch={(search) => set({ search })}
        />
        <FilterSelect
          label="Rating"
          value={values.rating}
          options={[
            { value: "", label: "Every rating" },
            ...[5, 4, 3, 2, 1].map((rating) => ({
              value: String(rating),
              label: rating === 1 ? "1 star" : `${rating} stars`,
            })),
          ]}
          onChange={(rating) => set({ rating })}
        />
      </Toolbar>
      <DataTable
        caption="Reviews"
        columns={columns}
        query={query}
        rowKey={({ _id }) => _id}
        hrefForPage={hrefForPage}
        empty={{
          icon: StarIcon,
          title: "No review matches",
          description: "Try another word or rating.",
        }}
      />
      <ConfirmDialog
        open={Boolean(toRemove)}
        onOpenChange={() => setToRemove(null)}
        title="Remove this review?"
        description="It disappears for good and no longer counts in the seller's rating. The buyer cannot review this order again."
        confirmLabel="Remove review"
        isPending={remove.isPending}
        onConfirm={() => toRemove && remove.mutate(toRemove._id)}
      />
    </>
  )
}
