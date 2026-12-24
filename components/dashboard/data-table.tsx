"use client"

import type { LucideIcon } from "lucide-react"

import { EmptyState } from "@/components/shared/empty-state"
import { LoadError } from "@/components/shared/load-error"
import { Pagination } from "@/components/shared/pagination"
import { Skeleton } from "@/components/ui/skeleton"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import type { PageMeta } from "@/lib/api"
import { cn } from "@/lib/utils"

export type Column<T> = {
  header: string
  cell: (row: T) => React.ReactNode
  align?: "right"
  // The first column names the row. On phones it becomes the card title.
  isTitle?: boolean
  // Buttons need no label on phones.
  isActions?: boolean
}

type Props<T> = {
  caption: string
  columns: Column<T>[]
  query: {
    data?: { data: T[]; meta: PageMeta }
    error: unknown
    isPending: boolean
    isPlaceholderData: boolean
    refetch: () => unknown
  }
  rowKey: (row: T) => string
  hrefForPage: (page: number) => string
  empty: {
    icon: LucideIcon
    title: string
    description: string
    action?: React.ReactNode
  }
}

// A table on wide screens and a list of cards on phones, from one definition.
export function DataTable<T>({
  caption,
  columns,
  query,
  rowKey,
  hrefForPage,
  empty,
}: Props<T>) {
  const { data, error, isPending, isPlaceholderData, refetch } = query

  if (isPending) {
    return (
      <div
        role="status"
        aria-label={`Loading ${caption.toLowerCase()}`}
        className="divide-y rounded-xl border"
      >
        {Array.from({ length: 6 }, (_, index) => (
          <div key={index} className="flex gap-4 p-4">
            <Skeleton className="h-6 flex-[2]" />
            <Skeleton className="h-6 flex-1" />
            <Skeleton className="hidden h-6 flex-1 sm:block" />
          </div>
        ))}
      </div>
    )
  }
  if (error || !data) {
    return (
      <LoadError
        title={`${caption} did not load`}
        error={error}
        onRetry={refetch}
      />
    )
  }
  if (!data.data.length) {
    return (
      <EmptyState
        icon={empty.icon}
        title={empty.title}
        description={empty.description}
      >
        {empty.action}
      </EmptyState>
    )
  }

  const fields = columns.filter(
    ({ isTitle, isActions }) => !isTitle && !isActions
  )
  const title = columns.find(({ isTitle }) => isTitle)
  const actions = columns.find(({ isActions }) => isActions)

  return (
    <div className="space-y-5">
      <div
        className={cn("transition-opacity", isPlaceholderData && "opacity-50")}
      >
        <div className="hidden overflow-hidden rounded-xl border bg-card lg:block">
          <Table>
            <caption className="sr-only">{caption}</caption>
            <TableHeader className="bg-muted">
              <TableRow>
                {columns.map(({ header, align, isActions }) => (
                  <TableHead
                    key={header}
                    className={cn(
                      "px-3 font-semibold first:pl-4 last:pr-4",
                      align === "right" && "text-right"
                    )}
                  >
                    {isActions ? (
                      <span className="sr-only">{header}</span>
                    ) : (
                      header
                    )}
                  </TableHead>
                ))}
              </TableRow>
            </TableHeader>
            <TableBody>
              {data.data.map((row) => (
                <TableRow key={rowKey(row)}>
                  {columns.map(({ header, cell, align, isTitle }) => (
                    <TableCell
                      key={header}
                      className={cn(
                        "px-3 py-3 first:pl-4 last:pr-4",
                        align === "right" && "text-right tabular-nums",
                        isTitle && "max-w-80 min-w-44 whitespace-normal"
                      )}
                    >
                      {cell(row)}
                    </TableCell>
                  ))}
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>

        <ul aria-label={caption} className="space-y-3 lg:hidden">
          {data.data.map((row) => (
            <li
              key={rowKey(row)}
              className="space-y-3 rounded-xl border bg-card p-4"
            >
              {title && <div>{title.cell(row)}</div>}
              <dl className="grid grid-cols-2 gap-x-4 gap-y-2.5 text-sm sm:grid-cols-3">
                {fields.map(({ header, cell }) => (
                  <div key={header} className="min-w-0">
                    <dt className="text-muted-foreground">{header}</dt>
                    <dd className="break-words">{cell(row)}</dd>
                  </div>
                ))}
              </dl>
              {actions && (
                <div className="flex flex-wrap gap-2 border-t pt-3">
                  {actions.cell(row)}
                </div>
              )}
            </li>
          ))}
        </ul>
      </div>
      <Pagination
        page={data.meta.page}
        totalPages={data.meta.totalPages}
        hrefFor={hrefForPage}
      />
    </div>
  )
}
