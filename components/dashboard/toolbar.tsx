"use client"

import { SearchIcon } from "lucide-react"

import { NativeSelect } from "@/components/shared/native-select"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"

export function Toolbar({ children }: { children: React.ReactNode }) {
  return <div className="mb-4 flex flex-wrap items-end gap-3">{children}</div>
}

export function SearchField({
  label,
  value,
  onSearch,
}: {
  label: string
  value?: string
  onSearch: (value: string) => void
}) {
  return (
    <form
      role="search"
      // Starts again when the filter is cleared from outside.
      key={value}
      className="relative w-full sm:w-72"
      onSubmit={(event) => {
        event.preventDefault()
        const search = new FormData(event.currentTarget).get("search")
        onSearch(String(search).trim())
      }}
    >
      <Input
        type="search"
        name="search"
        maxLength={100}
        aria-label={label}
        placeholder={label}
        defaultValue={value}
        className="pr-11"
      />
      <Button
        type="submit"
        variant="ghost"
        size="icon-sm"
        aria-label="Search"
        className="absolute top-1 right-1"
      >
        <SearchIcon />
      </Button>
    </form>
  )
}

export function FilterSelect({
  label,
  value,
  options,
  onChange,
}: {
  label: string
  value?: string
  // The first option is the unfiltered state.
  options: { value: string; label: string }[]
  onChange: (value: string) => void
}) {
  return (
    <NativeSelect
      aria-label={label}
      className="w-full min-[420px]:w-auto min-[420px]:min-w-40"
      value={value ?? ""}
      onChange={(event) => onChange(event.target.value)}
    >
      {options.map((option) => (
        <option key={option.value} value={option.value}>
          {option.label}
        </option>
      ))}
    </NativeSelect>
  )
}
