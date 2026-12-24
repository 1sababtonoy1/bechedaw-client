"use client"

import Link from "next/link"
import { useQuery } from "@tanstack/react-query"
import { PauseIcon } from "lucide-react"

import {
  BarList,
  MonthlyBars,
  MonthlyLines,
} from "@/components/dashboard/charts"
import { OverviewSkeleton } from "@/components/dashboard/overview-skeleton"
import { Panel } from "@/components/dashboard/panel"
import {
  RecentOrders,
  type RecentOrder,
} from "@/components/dashboard/recent-orders"
import { StatTiles } from "@/components/dashboard/stat-tiles"
import { LoadError } from "@/components/shared/load-error"
import { Rating } from "@/components/shared/rating"
import { buttonVariants } from "@/components/ui/button"
import { useAccount } from "@/hooks/use-account"
import { api } from "@/lib/api"
import { formatCount, formatPrice } from "@/lib/format"

export type ListingTotals = {
  total: number
  active: number
  paused: number
  pending: number
  sold: number
  rejected: number
}
type Analytics = {
  listings: ListingTotals
  orders: { total: number; revenue: number; pendingShipments: number }
  monthly: { month: string; orders: number; revenue: number }[]
  recentOrders: RecentOrder[]
  rating: number | null
  reviewCount: number
}

export const listingStatusItems = (listings: ListingTotals) => [
  { label: "On sale", value: listings.active },
  { label: "In review", value: listings.pending },
  { label: "Sold", value: listings.sold },
  { label: "Paused", value: listings.paused },
  { label: "Rejected", value: listings.rejected },
]

export function SellerOverview() {
  const { data: account } = useAccount()
  const { data, error, isPending, refetch } = useQuery({
    queryKey: ["analytics", "seller"],
    queryFn: async () => (await api<Analytics>("/seller/analytics")).data,
  })
  if (isPending) return <OverviewSkeleton />
  if (error) {
    return (
      <LoadError
        title="Your overview did not load"
        error={error}
        onRetry={refetch}
      />
    )
  }
  const { listings, orders } = data

  return (
    <>
      {account?.isSuspended && (
        <p
          role="alert"
          className="mb-6 flex items-start gap-3 rounded-xl border border-destructive/40 bg-destructive/10 p-4"
        >
          <PauseIcon
            aria-hidden
            className="mt-0.5 size-5 shrink-0 text-destructive"
          />
          <span>
            Your selling access is suspended. Your listings are hidden and you
            cannot create new ones. Ship the orders that are already paid, and
            contact us if you have questions.
          </span>
        </p>
      )}
      <StatTiles
        stats={[
          {
            label: "Listings",
            value: formatCount(listings.total),
            detail: `${listings.active} on sale, ${listings.pending} in review, ${listings.sold} sold`,
            href: "/dashboard/seller/listings",
          },
          {
            label: "Orders received",
            value: formatCount(orders.total),
            href: "/dashboard/seller/sales",
          },
          {
            label: "Sales revenue",
            value: formatPrice(orders.revenue),
            detail: "Without refunds",
            href: "/dashboard/seller/payments",
          },
          {
            label: "Waiting to be shipped",
            value: formatCount(orders.pendingShipments),
            detail: orders.pendingShipments ? "Buyers have paid" : "All done",
            href: "/dashboard/seller/sales?status=confirmed",
          },
        ]}
      />
      <div className="grid items-start gap-5 xl:grid-cols-[1.6fr_1fr]">
        <Panel
          title="Revenue by month"
          description="Paid orders, last 12 months"
        >
          <MonthlyBars
            caption="Revenue by month"
            data={data.monthly}
            series={[{ key: "revenue", label: "Revenue" }]}
            format={formatPrice}
          />
        </Panel>
        <Panel
          title="Recent orders"
          action={
            <Link
              href="/dashboard/seller/sales"
              className={buttonVariants({ variant: "ghost", size: "sm" })}
            >
              See all
            </Link>
          }
        >
          <RecentOrders
            orders={data.recentOrders}
            basePath="/dashboard/seller/sales"
            empty="No one has bought from you yet."
          />
        </Panel>
        <Panel title="Orders by month" description="Last 12 months">
          <MonthlyLines
            caption="Orders by month"
            data={data.monthly}
            series={[{ key: "orders", label: "Orders" }]}
          />
        </Panel>
        <div className="space-y-5">
          <Panel title="Your listings by status">
            <BarList
              items={listingStatusItems(listings)}
              empty="You have no listings yet."
            />
          </Panel>
          <Panel title="Your rating">
            {data.rating ? (
              <p className="flex flex-wrap items-center gap-3">
                <span className="text-3xl font-bold">{data.rating}</span>
                <Rating value={data.rating} />
                <span className="text-muted-foreground">
                  from {data.reviewCount}{" "}
                  {data.reviewCount === 1 ? "review" : "reviews"}
                </span>
              </p>
            ) : (
              <p className="text-muted-foreground">
                Your first review appears here.
              </p>
            )}
          </Panel>
        </div>
      </div>
    </>
  )
}
