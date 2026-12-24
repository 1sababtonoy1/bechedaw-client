"use client"

import { usePathname, useRouter, useSearchParams } from "next/navigation"

// Table filters live in the address bar, like the listing filters.
export function useQueryParams<K extends string>(...keys: K[]) {
  const router = useRouter()
  const pathname = usePathname()
  const params = useSearchParams()
  type Values = Partial<Record<K | "page", string>>

  const values: Values = {}
  for (const key of [...keys, "page"] as (K | "page")[]) {
    const value = params.get(key)
    if (value) values[key] = value
  }

  function hrefWith(changes: Partial<Record<K | "page", string | undefined>>) {
    const next = new URLSearchParams(params)
    if (!("page" in changes)) next.delete("page")
    for (const [key, value] of Object.entries(changes)) {
      if (value) next.set(key, value as string)
      else next.delete(key)
    }
    return next.size ? `${pathname}?${next}` : pathname
  }

  return {
    values,
    hrefForPage: (page: number) =>
      hrefWith({ page: page === 1 ? undefined : String(page) } as Values),
    set: (changes: Partial<Record<K, string | undefined>>) =>
      router.replace(hrefWith(changes as Values), { scroll: false }),
  }
}
