"use client"

import { useState } from "react"
import { useQuery } from "@tanstack/react-query"
import { SearchXIcon, SlidersHorizontalIcon, XIcon } from "lucide-react"

import { ListingFilters } from "@/components/listings/listing-filters"
import {
  ListingGrid,
  ListingGridSkeleton,
} from "@/components/listings/listing-card"
import { EmptyState } from "@/components/shared/empty-state"
import { LoadError } from "@/components/shared/load-error"
import { NativeSelect } from "@/components/shared/native-select"
import { Pagination } from "@/components/shared/pagination"
import { Button } from "@/components/ui/button"
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet"
import { useListingFilters } from "@/hooks/use-listing-filters"
import { conditionInfo } from "@/lib/conditions"
import { formatPrice } from "@/lib/format"
import { categoriesQuery, listingsQuery } from "@/lib/queries"
import type { Condition } from "@/lib/types"
import { cn } from "@/lib/utils"

const sorts = [
  { value: "", label: "Newest first" },
  { value: "price-asc", label: "Price: low to high" },
  { value: "price-desc", label: "Price: high to low" },
  { value: "popular", label: "Most viewed" },
]

function useChips(
  { filters, setFilters }: ReturnType<typeof useListingFilters>,
  hideCategory: boolean
) {
  const { data: categories } = useQuery(categoriesQuery)
  const chips: { label: string; remove: () => void }[] = []

  if (filters.search) {
    chips.push({
      label: `“${filters.search}”`,
      remove: () => setFilters({ search: undefined }),
    })
  }
  const category = categories?.find(({ _id }) => _id === filters.category)
  if (category && !hideCategory) {
    chips.push({
      label: category.name,
      remove: () => setFilters({ category: undefined }),
    })
  }
  const selected = filters.condition?.split(",") ?? []
  for (const value of selected) {
    chips.push({
      label: conditionInfo[value as Condition]?.label ?? value,
      remove: () =>
        setFilters({
          condition: selected.filter((other) => other !== value).join(","),
        }),
    })
  }
  if (filters.minPrice) {
    chips.push({
      label: `From ${formatPrice(Number(filters.minPrice))}`,
      remove: () => setFilters({ minPrice: undefined }),
    })
  }
  if (filters.maxPrice) {
    chips.push({
      label: `Up to ${formatPrice(Number(filters.maxPrice))}`,
      remove: () => setFilters({ maxPrice: undefined }),
    })
  }
  if (filters.location) {
    chips.push({
      label: filters.location,
      remove: () => setFilters({ location: undefined }),
    })
  }
  return chips
}

export function ListingBrowser({ categoryId }: { categoryId?: string }) {
  const browser = useListingFilters()
  const { filters, setFilters, hrefWith, clear } = browser
  const [isSheetOpen, setIsSheetOpen] = useState(false)
  const chips = useChips(browser, Boolean(categoryId))
  const { data, error, isPending, isPlaceholderData, refetch } = useQuery(
    listingsQuery(categoryId ? { ...filters, category: categoryId } : filters)
  )
  const filterProps = { filters, setFilters, hideCategory: Boolean(categoryId) }
  const total = data?.meta.total ?? 0

  return (
    <div className="grid gap-8 lg:grid-cols-[15rem_1fr] lg:gap-10">
      <aside aria-label="Filters" className="hidden lg:block">
        <ListingFilters {...filterProps} idPrefix="sidebar" />
      </aside>

      <div className="min-w-0 space-y-5">
        <h2 className="sr-only">Results</h2>
        <div className="flex flex-wrap items-center gap-3">
          <p aria-live="polite" className="mr-auto text-muted-foreground">
            {data && (total === 1 ? "1 item" : `${total} items`)}
          </p>
          <Sheet open={isSheetOpen} onOpenChange={setIsSheetOpen}>
            <SheetTrigger
              render={<Button variant="outline" className="lg:hidden" />}
            >
              <SlidersHorizontalIcon />
              Filters
            </SheetTrigger>
            <SheetContent side="left">
              <SheetHeader>
                <SheetTitle className="text-lg font-bold">Filters</SheetTitle>
              </SheetHeader>
              <div className="flex-1 overflow-y-auto px-4 pb-4">
                <ListingFilters {...filterProps} idPrefix="sheet" />
              </div>
              <div className="border-t p-4">
                <Button
                  className="w-full"
                  size="lg"
                  onClick={() => setIsSheetOpen(false)}
                >
                  Show {total === 1 ? "1 item" : `${total} items`}
                </Button>
              </div>
            </SheetContent>
          </Sheet>
          <NativeSelect
            aria-label="Sort by"
            className="w-48"
            value={filters.sort ?? ""}
            onChange={(event) => setFilters({ sort: event.target.value })}
          >
            {sorts.map(({ value, label }) => (
              <option key={value} value={value}>
                {label}
              </option>
            ))}
          </NativeSelect>
        </div>

        {chips.length > 0 && (
          <ul aria-label="Active filters" className="flex flex-wrap gap-2">
            {chips.map(({ label, remove }) => (
              <li key={label}>
                <Button
                  variant="secondary"
                  size="sm"
                  aria-label={`Remove filter ${label}`}
                  onClick={remove}
                >
                  {label}
                  <XIcon />
                </Button>
              </li>
            ))}
            <li>
              <Button variant="ghost" size="sm" onClick={clear}>
                Clear all
              </Button>
            </li>
          </ul>
        )}

        {isPending ? (
          <ListingGridSkeleton count={6} />
        ) : error ? (
          <LoadError
            title="Listings did not load"
            error={error}
            onRetry={refetch}
          />
        ) : data.data.length ? (
          <>
            <ListingGrid
              listings={data.data}
              className={cn(
                "transition-opacity",
                isPlaceholderData && "opacity-50"
              )}
            />
            <div className="pt-4">
              <Pagination
                page={data.meta.page}
                totalPages={data.meta.totalPages}
                hrefFor={(page) =>
                  hrefWith({ page: page === 1 ? undefined : String(page) })
                }
              />
            </div>
          </>
        ) : (
          <EmptyState
            icon={SearchXIcon}
            title="Nothing matches yet"
            description={
              chips.length
                ? "Remove a filter or try a shorter search word."
                : "No one is selling here right now. New items arrive often."
            }
          >
            {chips.length > 0 && (
              <Button onClick={clear}>Clear all filters</Button>
            )}
          </EmptyState>
        )}
      </div>
    </div>
  )
}
