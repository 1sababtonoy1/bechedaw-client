"use client"

import { useState } from "react"
import Link from "next/link"
import { keepPreviousData, useQuery } from "@tanstack/react-query"
import { TagsIcon } from "lucide-react"

import { DataTable, type Column } from "@/components/dashboard/data-table"
import {
  listingStatusOptions,
  StatusBadge,
} from "@/components/dashboard/status-badge"
import {
  FilterSelect,
  SearchField,
  Toolbar,
} from "@/components/dashboard/toolbar"
import { ListingTitle } from "@/components/listings/listing-title"
import { ConfirmDialog } from "@/components/shared/confirm-dialog"
import { Button, buttonVariants } from "@/components/ui/button"
import { useAction } from "@/hooks/use-action"
import { useQueryParams } from "@/hooks/use-query-params"
import { api, type PageMeta } from "@/lib/api"
import { formatCount, formatDate, formatPrice } from "@/lib/format"
import type { ListingStatus } from "@/lib/types"

type Listing = {
  _id: string
  title: string
  images: string[]
  price: number
  status: ListingStatus
  rejectionReason: string | null
  views: number
  createdAt: string
  category?: { name: string }
}

const reload = [["own-listings"], ["listings"], ["analytics"]]

export function OwnListings() {
  const { values, set, hrefForPage } = useQueryParams("search", "status")
  const [toDelete, setToDelete] = useState<Listing | null>(null)
  const query = useQuery({
    queryKey: ["own-listings", values],
    queryFn: () =>
      api<Listing[], PageMeta>("/seller/listings", { query: values }),
    placeholderData: keepPreviousData,
  })
  const pause = useAction(
    ({ id, isPaused }: { id: string; isPaused: boolean }) =>
      api(`/seller/listings/${id}/pause`, {
        method: "PATCH",
        body: { isPaused },
      }),
    { reload }
  )
  const remove = useAction(
    (id: string) => api(`/seller/listings/${id}`, { method: "DELETE" }),
    { reload, onDone: () => setToDelete(null) }
  )

  const columns: Column<Listing>[] = [
    {
      header: "Listing",
      isTitle: true,
      cell: ({ _id, title, images, status, category, rejectionReason }) => (
        <ListingTitle
          title={title}
          image={images[0]}
          href={
            ["active", "sold"].includes(status) ? `/listings/${_id}` : undefined
          }
          detail={
            status === "rejected" && rejectionReason
              ? `Reason: ${rejectionReason}`
              : category?.name
          }
        />
      ),
    },
    {
      header: "Price",
      align: "right",
      cell: ({ price }) => formatPrice(price),
    },
    {
      header: "Status",
      cell: ({ status }) => <StatusBadge kind="listing" status={status} />,
    },
    {
      header: "Views",
      align: "right",
      cell: ({ views }) => formatCount(views),
    },
    { header: "Created", cell: ({ createdAt }) => formatDate(createdAt) },
    {
      header: "Actions",
      isActions: true,
      align: "right",
      cell: (listing) => (
        <span className="inline-flex flex-wrap gap-2 lg:flex-nowrap lg:justify-end">
          {["active", "approved"].includes(listing.status) && (
            <Button
              variant="outline"
              size="sm"
              disabled={pause.isPending}
              onClick={() =>
                pause.mutate({
                  id: listing._id,
                  isPaused: listing.status === "active",
                })
              }
            >
              {listing.status === "active" ? "Pause" : "Resume"}
            </Button>
          )}
          {listing.status !== "sold" && (
            <Link
              href={`/dashboard/seller/listings/${listing._id}/edit`}
              aria-label={`Edit ${listing.title}`}
              className={buttonVariants({ variant: "secondary", size: "sm" })}
            >
              Edit
            </Link>
          )}
          <Button
            variant="destructive"
            size="sm"
            aria-label={`Delete ${listing.title}`}
            onClick={() => setToDelete(listing)}
          >
            Delete
          </Button>
        </span>
      ),
    },
  ]
  const isFiltered = Boolean(values.search || values.status)

  return (
    <>
      <Toolbar>
        <SearchField
          label="Search your listings"
          value={values.search}
          onSearch={(search) => set({ search })}
        />
        <FilterSelect
          label="Listing status"
          value={values.status}
          options={listingStatusOptions}
          onChange={(status) => set({ status })}
        />
      </Toolbar>
      <DataTable
        caption="Your listings"
        columns={columns}
        query={query}
        rowKey={({ _id }) => _id}
        hrefForPage={hrefForPage}
        empty={{
          icon: TagsIcon,
          title: isFiltered ? "No listing matches" : "You have no listings yet",
          description: isFiltered
            ? "Try another search or status."
            : "Add photos, a price and an honest description to sell your first item.",
          action: !isFiltered && (
            <Link
              href="/dashboard/seller/listings/create"
              className={buttonVariants()}
            >
              Create listing
            </Link>
          ),
        }}
      />
      <ConfirmDialog
        open={Boolean(toDelete)}
        onOpenChange={() => setToDelete(null)}
        title="Delete this listing?"
        description={`${toDelete?.title ?? "This listing"} is taken off the marketplace for good. Past orders and reviews stay as they are.`}
        confirmLabel="Delete listing"
        isPending={remove.isPending}
        onConfirm={() => toDelete && remove.mutate(toDelete._id)}
      />
    </>
  )
}
