"use client"

import { useRouter } from "next/navigation"
import { SearchIcon } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { cn } from "@/lib/utils"

export function SearchForm({ className }: { className?: string }) {
  const router = useRouter()

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const search = String(new FormData(event.currentTarget).get("search"))
    const query = new URLSearchParams(
      search.trim() ? { search: search.trim() } : {}
    )
    router.push(`/listings${query.size ? `?${query}` : ""}`)
  }

  return (
    <form
      role="search"
      action="/listings"
      onSubmit={handleSubmit}
      className={cn("relative", className)}
    >
      <Input
        type="search"
        name="search"
        maxLength={100}
        aria-label="Search listings"
        placeholder="Search for a phone, sofa, bicycle…"
        className="pr-12 [&::-webkit-search-cancel-button]:hidden"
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
