"use client"

import { useState } from "react"
import Image from "next/image"
import { keepPreviousData, useQuery } from "@tanstack/react-query"
import { StarIcon, TagsIcon } from "lucide-react"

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
import { ConditionBadge } from "@/components/listings/condition-badge"
import { ListingTitle } from "@/components/listings/listing-title"
import { ReasonDialog } from "@/components/shared/reason-dialog"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { useAction } from "@/hooks/use-action"
import { useQueryParams } from "@/hooks/use-query-params"
import { api, type PageMeta } from "@/lib/api"
import { formatCount, formatDate, formatPrice } from "@/lib/format"
import { categoriesQuery } from "@/lib/queries"
import type { Condition, ListingStatus, Person } from "@/lib/types"

type Listing = {
  _id: string
  title: string
  description: string
  images: string[]
  price: number
  condition: Condition
  location: string
  status: ListingStatus
  rejectionReason: string | null
  isFeatured: boolean
  views: number
  createdAt: string
  category?: { name: string }
  seller?: Person
}

const reload = [["admin-listings"], ["listings"], ["analytics"], ["categories"]]

export function AdminListingsTable({ sellerId }: { sellerId?: string }) {
  const { values, set, hrefForPage } = useQueryParams(
    "search",
    "status",
    "category",
    "sort"
  )
  const { data: categories } = useQuery(categoriesQuery)
  const [opened, setOpened] = useState<Listing | null>(null)
  const [reasonFor, setReasonFor] = useState<{
    kind: "reject" | "remove"
    listing: Listing
  } | null>(null)
  const closeAll = () => {
    setOpened(null)
    setReasonFor(null)
  }

  const query = useQuery({
    queryKey: ["admin-listings", sellerId, values],
    queryFn: () =>
      api<Listing[], PageMeta>("/admin/listings", {
        query: { ...values, seller: sellerId },
      }),
    placeholderData: keepPreviousData,
  })
  const approve = useAction(
    (id: string) => api(`/admin/listings/${id}/approve`, { method: "PATCH" }),
    { reload, onDone: closeAll }
  )
  const withReason = useAction(
    ({
      id,
      kind,
      reason,
    }: {
      id: string
      kind: "reject" | "remove"
      reason: string
    }) =>
      kind === "reject"
        ? api(`/admin/listings/${id}/reject`, {
            method: "PATCH",
            body: { reason },
          })
        : api(`/admin/listings/${id}`, { method: "DELETE", body: { reason } }),
    { reload, onDone: closeAll }
  )
  const feature = useAction(
    ({ id, isFeatured }: { id: string; isFeatured: boolean }) =>
      api(`/admin/listings/${id}/feature`, {
        method: "PATCH",
        body: { isFeatured },
      }),
    { reload }
  )

  const columns: Column<Listing>[] = [
    {
      header: "Listing",
      isTitle: true,
      cell: (listing) => (
        <ListingTitle
          title={listing.title}
          image={listing.images[0]}
          detail={listing.category?.name}
          href={
            ["active", "sold"].includes(listing.status)
              ? `/listings/${listing._id}`
              : undefined
          }
        />
      ),
    },
    ...(sellerId
      ? []
      : [
          {
            header: "Seller",
            cell: ({ seller }: Listing) => seller?.businessName || seller?.name,
          },
        ]),
    {
      header: "Price",
      align: "right",
      cell: ({ price }) => formatPrice(price),
    },
    {
      header: "Status",
      cell: ({ status, isFeatured }) => (
        <span className="inline-flex flex-wrap items-center gap-1.5">
          <StatusBadge kind="listing" status={status} />
          {isFeatured && (
            <span className="inline-flex items-center gap-1 text-xs font-medium">
              <StarIcon
                aria-hidden
                className="size-3.5 fill-primary text-primary"
              />
              Featured
            </span>
          )}
        </span>
      ),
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
          {listing.status === "pending" ? (
            <Button size="sm" onClick={() => setOpened(listing)}>
              Review
            </Button>
          ) : (
            <Button
              size="sm"
              variant="secondary"
              onClick={() => setOpened(listing)}
            >
              Open
            </Button>
          )}
          {listing.status === "active" && (
            <Button
              size="sm"
              variant="outline"
              disabled={feature.isPending}
              onClick={() =>
                feature.mutate({
                  id: listing._id,
                  isFeatured: !listing.isFeatured,
                })
              }
            >
              {listing.isFeatured ? "Unfeature" : "Feature"}
            </Button>
          )}
          <Button
            size="sm"
            variant="destructive"
            aria-label={`Remove ${listing.title}`}
            onClick={() => setReasonFor({ kind: "remove", listing })}
          >
            Remove
          </Button>
        </span>
      ),
    },
  ]

  return (
    <>
      <Toolbar>
        <SearchField
          label="Search title or description"
          value={values.search}
          onSearch={(search) => set({ search })}
        />
        <FilterSelect
          label="Listing status"
          value={values.status}
          options={listingStatusOptions}
          onChange={(status) => set({ status })}
        />
        <FilterSelect
          label="Category"
          value={values.category}
          options={[
            { value: "", label: "Every category" },
            ...(categories ?? []).map(({ _id, name }) => ({
              value: _id,
              label: name,
            })),
          ]}
          onChange={(category) => set({ category })}
        />
        <FilterSelect
          label="Sort by"
          value={values.sort}
          options={[
            { value: "", label: "Newest first" },
            { value: "oldest", label: "Oldest first" },
            { value: "price-asc", label: "Price: low to high" },
            { value: "price-desc", label: "Price: high to low" },
            { value: "popular", label: "Most viewed" },
          ]}
          onChange={(sort) => set({ sort })}
        />
      </Toolbar>
      <DataTable
        caption="Listings"
        columns={columns}
        query={query}
        rowKey={({ _id }) => _id}
        hrefForPage={hrefForPage}
        empty={{
          icon: TagsIcon,
          title: "No listing matches",
          description:
            values.status === "pending"
              ? "Every listing has been reviewed."
              : "Try another search or filter.",
        }}
      />

      <Dialog open={Boolean(opened)} onOpenChange={() => setOpened(null)}>
        <DialogContent className="max-h-[90svh] overflow-y-auto sm:max-w-2xl">
          {opened && (
            <>
              <DialogHeader>
                <DialogTitle className="pr-8 text-xl font-bold">
                  {opened.title}
                </DialogTitle>
                <DialogDescription>
                  {opened.seller?.businessName || opened.seller?.name},{" "}
                  {opened.location}
                </DialogDescription>
              </DialogHeader>
              <ul className="grid grid-cols-2 gap-2 sm:grid-cols-3">
                {opened.images.map((image, index) => (
                  <li
                    key={image}
                    className="relative aspect-4/3 overflow-hidden rounded-lg bg-muted first:last:col-span-full"
                  >
                    <Image
                      src={image}
                      alt={`Photo ${index + 1}`}
                      fill
                      sizes="(min-width: 640px) 620px, 100vw"
                      className="object-cover"
                    />
                  </li>
                ))}
              </ul>
              <div className="flex flex-wrap items-center gap-3">
                <span className="text-2xl font-bold">
                  {formatPrice(opened.price)}
                </span>
                <ConditionBadge condition={opened.condition} />
                <StatusBadge kind="listing" status={opened.status} />
                <span className="text-sm text-muted-foreground">
                  {opened.category?.name}
                </span>
              </div>
              <p className="whitespace-pre-line">{opened.description}</p>
              {opened.rejectionReason && (
                <p>
                  <span className="text-muted-foreground">
                    Rejected because:
                  </span>{" "}
                  {opened.rejectionReason}
                </p>
              )}
              {opened.status === "pending" && (
                <DialogFooter>
                  <Button
                    variant="destructive"
                    onClick={() =>
                      setReasonFor({ kind: "reject", listing: opened })
                    }
                  >
                    Reject
                  </Button>
                  <Button
                    disabled={approve.isPending}
                    onClick={() => approve.mutate(opened._id)}
                  >
                    Approve
                  </Button>
                </DialogFooter>
              )}
            </>
          )}
        </DialogContent>
      </Dialog>
      <ReasonDialog
        open={Boolean(reasonFor)}
        onOpenChange={() => setReasonFor(null)}
        title={
          reasonFor?.kind === "reject"
            ? "Reject this listing?"
            : "Remove this listing?"
        }
        description={
          reasonFor?.kind === "reject"
            ? "The seller reads your reason, can correct the listing and send it again."
            : "It disappears from the marketplace for good. The seller reads your reason. Past orders stay."
        }
        confirmLabel={reasonFor?.kind === "reject" ? "Reject" : "Remove"}
        destructive
        isPending={withReason.isPending}
        onConfirm={(reason) =>
          reasonFor &&
          withReason.mutate({
            id: reasonFor.listing._id,
            kind: reasonFor.kind,
            reason,
          })
        }
      />
    </>
  )
}
