"use client"

import { useState } from "react"
import { useQuery } from "@tanstack/react-query"

import { NativeSelect } from "@/components/shared/native-select"
import { Button } from "@/components/ui/button"
import { Checkbox } from "@/components/ui/checkbox"
import { FieldError } from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import type { useListingFilters } from "@/hooks/use-listing-filters"
import { conditionInfo } from "@/lib/conditions"
import { categoriesQuery } from "@/lib/queries"
import { conditions } from "@/lib/types"

type Filters = ReturnType<typeof useListingFilters>

// Ticks and choices apply at once. Typed values apply with the button or
// Enter, so the results do not jump while someone is typing.
export function ListingFilters({
  filters,
  setFilters,
  hideCategory,
  idPrefix,
}: Pick<Filters, "filters" | "setFilters"> & {
  hideCategory?: boolean
  // The form is on the page twice: in the sidebar and in the mobile sheet.
  idPrefix: string
}) {
  const { data: categories } = useQuery(categoriesQuery)
  const [error, setError] = useState<string>()
  const selected = filters.condition?.split(",") ?? []
  const id = (name: string) => `${idPrefix}-${name}`

  function toggleCondition(value: string, checked: boolean) {
    const next = conditions.filter((condition) =>
      condition === value ? checked : selected.includes(condition)
    )
    setFilters({ condition: next.join(",") })
  }

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const form = new FormData(event.currentTarget)
    const read = (name: string) => String(form.get(name) ?? "").trim()
    const [minPrice, maxPrice] = [read("minPrice"), read("maxPrice")]
    if (minPrice && maxPrice && Number(minPrice) > Number(maxPrice)) {
      setError("The lowest price is above the highest price.")
      return
    }
    setError(undefined)
    setFilters({ minPrice, maxPrice, location: read("location") })
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {!hideCategory && (
        <div className="space-y-2">
          <Label htmlFor={id("category")} className="text-base font-bold">
            Category
          </Label>
          <NativeSelect
            id={id("category")}
            value={filters.category ?? ""}
            onChange={(event) => setFilters({ category: event.target.value })}
          >
            <option value="">All categories</option>
            {categories?.map(({ _id, name }) => (
              <option key={_id} value={_id}>
                {name}
              </option>
            ))}
          </NativeSelect>
        </div>
      )}

      <fieldset className="space-y-2.5">
        <legend className="mb-2 text-base font-bold">Condition</legend>
        {conditions.map((value) => (
          <div key={value} className="flex items-center gap-2.5">
            <Checkbox
              id={id(value)}
              checked={selected.includes(value)}
              onCheckedChange={(checked) => toggleCondition(value, checked)}
            />
            <Label htmlFor={id(value)} className="flex-1 font-normal">
              {conditionInfo[value].label}
            </Label>
          </div>
        ))}
      </fieldset>

      {/* The key puts the typed fields back in step with the address bar. */}
      <div
        key={`${filters.minPrice}-${filters.maxPrice}-${filters.location}`}
        className="space-y-6"
      >
        <fieldset className="space-y-2">
          <legend className="mb-2 text-base font-bold">Price in taka</legend>
          <div className="flex items-center gap-2">
            <Input
              name="minPrice"
              type="number"
              inputMode="numeric"
              min={0}
              placeholder="Lowest"
              aria-label="Lowest price"
              defaultValue={filters.minPrice}
              aria-invalid={Boolean(error)}
            />
            <span aria-hidden>to</span>
            <Input
              name="maxPrice"
              type="number"
              inputMode="numeric"
              min={0}
              placeholder="Highest"
              aria-label="Highest price"
              defaultValue={filters.maxPrice}
              aria-invalid={Boolean(error)}
            />
          </div>
          {error && <FieldError>{error}</FieldError>}
        </fieldset>
        <div className="space-y-2">
          <Label htmlFor={id("location")} className="text-base font-bold">
            Location
          </Label>
          <Input
            id={id("location")}
            name="location"
            maxLength={100}
            placeholder="City or area"
            defaultValue={filters.location}
          />
        </div>
      </div>

      <Button type="submit" variant="secondary" className="w-full">
        Apply price and location
      </Button>
    </form>
  )
}
