import Link from "next/link"
import { ChevronLeftIcon, ChevronRightIcon } from "lucide-react"

import { buttonVariants } from "@/components/ui/button"
import { cn } from "@/lib/utils"

// First, last, and the neighbours of the current page. 0 stands for a gap.
function pagesToShow(page: number, total: number) {
  const pages = [1, page - 1, page, page + 1, total].filter(
    (value) => value >= 1 && value <= total
  )
  const unique = [...new Set(pages)].sort((a, b) => a - b)
  return unique.flatMap((value, index) =>
    index && value - unique[index - 1] > 1 ? [0, value] : [value]
  )
}

export function Pagination({
  page,
  totalPages,
  hrefFor,
}: {
  page: number
  totalPages: number
  hrefFor: (page: number) => string
}) {
  if (totalPages <= 1) return null

  const step = (target: number, label: string, icon: React.ReactNode) =>
    target >= 1 && target <= totalPages ? (
      <Link
        href={hrefFor(target)}
        aria-label={label}
        className={buttonVariants({ variant: "outline", size: "icon" })}
      >
        {icon}
      </Link>
    ) : (
      <span
        aria-hidden
        className={cn(
          buttonVariants({ variant: "outline", size: "icon" }),
          "pointer-events-none opacity-40"
        )}
      >
        {icon}
      </span>
    )

  return (
    <nav
      aria-label="Pages"
      className="flex flex-wrap items-center justify-center gap-2"
    >
      {step(page - 1, "Previous page", <ChevronLeftIcon />)}
      {pagesToShow(page, totalPages).map((value, index) =>
        value === 0 ? (
          <span key={`gap-${index}`} aria-hidden className="px-1">
            …
          </span>
        ) : (
          <Link
            key={value}
            href={hrefFor(value)}
            aria-label={`Page ${value}`}
            aria-current={value === page ? "page" : undefined}
            className={buttonVariants({
              variant: value === page ? "default" : "outline",
              size: "icon",
            })}
          >
            {value}
          </Link>
        )
      )}
      {step(page + 1, "Next page", <ChevronRightIcon />)}
    </nav>
  )
}
