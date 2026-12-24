"use client"

import { useCallback } from "react"
import { usePathname, useRouter, useSearchParams } from "next/navigation"

import type { ListingFilters } from "@/lib/queries"

const keys = [
  "search",
  "category",
  "minPrice",
  "maxPrice",
  "condition",
  "location",
  "sort",
  "page",
] as const
type Key = (typeof keys)[number]

// The address bar holds the filters, so a result can be shared, refreshed and
// reached with the back button.
export function useListingFilters() {
  const router = useRouter()
  const pathname = usePathname()
  const params = useSearchParams()

  const filters: ListingFilters = {}
  for (const key of keys) {
    const value = params.get(key)
    if (value) filters[key] = value
  }

  const hrefWith = useCallback(
    (changes: Partial<Record<Key, string | undefined>>) => {
      const next = new URLSearchParams(params)
      // Another filter gives another result, so start at its first page.
      if (!("page" in changes)) next.delete("page")
      for (const [key, value] of Object.entries(changes)) {
        if (value) next.set(key, value)
        else next.delete(key)
      }
      return next.size ? `${pathname}?${next}` : pathname
    },
    [params, pathname]
  )

  return {
    filters,
    hrefWith,
    setFilters: (changes: Partial<Record<Key, string | undefined>>) =>
      router.push(hrefWith(changes), { scroll: false }),
    clear: () => router.push(pathname, { scroll: false }),
  }
}
