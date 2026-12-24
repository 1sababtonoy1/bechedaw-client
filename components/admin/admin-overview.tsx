"use client"

import Link from "next/link"
import { useQuery } from "@tanstack/react-query"

import {
  BarList,
  MonthlyBars,
  MonthlyLines,
} from "@/components/dashboard/charts"
import { OverviewSkeleton } from "@/components/dashboard/overview-skeleton"
import { Panel } from "@/components/dashboard/panel"
import { StatTiles } from "@/components/dashboard/stat-tiles"
import {
  listingStatusItems,
  type ListingTotals,
} from "@/components/seller/seller-overview"
import { LoadError } from "@/components/shared/load-error"
import { api } from "@/lib/api"
import { formatCount, formatPrice } from "@/lib/format"

type Overview = {
  users: {
    total: number
    buyers: number
    sellers: number
    pendingSellers: number
    approvedSellers: number
    banned: number
  }
  listings: ListingTotals
  orders: {
    total: number
    revenue: number
    refunded: number
    openRefundRequests: number
  }
  averageOrder: number
  monthlyOrders: { month: string; orders: number; revenue: number }[]
  monthlyListings: { month: string; listings: number }[]
  pendingApplications: number
}

// What needs a decision comes first; the numbers follow.
function ToDo({ data }: { data: Overview }) {
  const tasks = [
    {
      count: data.listings.pending,
      one: "listing to review",
      many: "listings to review",
      href: "/dashboard/admin/listings?status=pending",
    },
    {
      count: data.pendingApplications,
      one: "seller application to review",
      many: "seller applications to review",
      href: "/dashboard/admin/sellers?view=applications&status=pending",
    },
    {
      count: data.orders.openRefundRequests,
      one: "refund request to decide",
      many: "refund requests to decide",
      href: "/dashboard/admin/orders?refund=requested",
    },
  ].filter(({ count }) => count > 0)

  return (
    <Panel title="Waiting for you" className="mb-6">
      {tasks.length ? (
        <ul className="flex flex-wrap gap-3">
          {tasks.map(({ count, one, many, href }) => (
            <li key={href}>
              <Link
                href={href}
                className="flex items-baseline gap-2 rounded-lg bg-secondary px-4 py-2.5 font-medium text-secondary-foreground outline-none hover:underline focus-visible:ring-3 focus-visible:ring-ring/50"
              >
                <span className="text-xl font-bold tabular-nums">{count}</span>
                {count === 1 ? one : many}
              </Link>
            </li>
          ))}
        </ul>
      ) : (
        <p className="text-muted-foreground">
          Nothing to review. New listings, applications and refund requests
          appear here.
        </p>
      )}
    </Panel>
  )
}

export function AdminOverview() {
  const { data, error, isPending, refetch } = useQuery({
    queryKey: ["analytics", "admin", "overview"],
    queryFn: async () =>
      (await api<Overview>("/admin/analytics/overview")).data,
  })
  if (isPending) return <OverviewSkeleton tiles={6} />
  if (error) {
    return (
      <LoadError
        title="The overview did not load"
        error={error}
        onRetry={refetch}
      />
    )
  }
  const { users, listings, orders } = data
  // Both series count things per month, so they can share one axis.
  const activity = data.monthlyOrders.map(
    ({ month, orders: placed }, index) => ({
      month,
      listings: data.monthlyListings[index]?.listings ?? 0,
      orders: placed,
    })
  )

  return (
    <>
      <ToDo data={data} />
      <StatTiles
        stats={[
          {
            label: "Users",
            value: formatCount(users.total),
            detail: `${users.buyers} buyers, ${users.banned} banned`,
            href: "/dashboard/admin/users",
          },
          {
            label: "Sellers",
            value: formatCount(users.sellers),
            detail: `${users.approvedSellers} approved, ${users.pendingSellers} pending`,
            href: "/dashboard/admin/sellers",
          },
          {
            label: "Listings",
            value: formatCount(listings.total),
            detail: `${listings.active} on sale, ${listings.pending} in review, ${listings.sold} sold`,
            href: "/dashboard/admin/listings",
          },
          {
            label: "Orders",
            value: formatCount(orders.total),
            href: "/dashboard/admin/orders",
          },
          {
            label: "Revenue",
            value: formatPrice(orders.revenue),
            detail: `${formatPrice(orders.refunded)} refunded`,
            href: "/dashboard/admin/transactions",
          },
          {
            label: "Average order",
            value: formatPrice(data.averageOrder),
            detail: "Paid orders",
            href: "/dashboard/admin/analytics",
          },
        ]}
      />
      <div className="grid items-start gap-5 xl:grid-cols-2">
        <Panel
          title="Revenue by month"
          description="Paid orders, last 12 months"
        >
          <MonthlyBars
            caption="Revenue by month"
            data={data.monthlyOrders}
            series={[{ key: "revenue", label: "Revenue" }]}
            format={formatPrice}
          />
        </Panel>
        <Panel
          title="New listings and orders by month"
          description="Last 12 months"
        >
          <MonthlyLines
            caption="New listings and orders by month"
            data={activity}
            series={[
              { key: "listings", label: "New listings" },
              { key: "orders", label: "Orders" },
            ]}
          />
        </Panel>
        <Panel title="Listings by status" className="xl:col-span-2">
          <BarList
            items={listingStatusItems(listings)}
            empty="There are no listings yet."
          />
        </Panel>
      </div>
    </>
  )
}
