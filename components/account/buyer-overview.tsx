"use client"

import Link from "next/link"
import { useQuery } from "@tanstack/react-query"

import { MonthlyBars } from "@/components/dashboard/charts"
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
import { api } from "@/lib/api"
import { formatCount, formatPrice } from "@/lib/format"
import type { SellerReview } from "@/lib/types"

type Analytics = {
  orders: { total: number; spent: number; delivered: number }
  wishlistCount: number
  monthly: { month: string; orders: number; spent: number }[]
  recentOrders: RecentOrder[]
  recentReviews: SellerReview[]
}

const more = buttonVariants({ variant: "ghost", size: "sm" })

export function BuyerOverview() {
  const { data, error, isPending, refetch } = useQuery({
    queryKey: ["analytics", "buyer"],
    queryFn: async () => (await api<Analytics>("/analytics")).data,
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

  return (
    <>
      <StatTiles
        stats={[
          {
            label: "Orders placed",
            value: formatCount(data.orders.total),
            href: "/dashboard/user/orders",
          },
          {
            label: "Amount spent",
            value: formatPrice(data.orders.spent),
            detail: "Without refunds",
            href: "/dashboard/user/payments",
          },
          {
            label: "Delivered",
            value: formatCount(data.orders.delivered),
            href: "/dashboard/user/orders?status=delivered",
          },
          {
            label: "Saved items",
            value: formatCount(data.wishlistCount),
            href: "/dashboard/user/wishlist",
          },
        ]}
      />
      <div className="grid items-start gap-5 xl:grid-cols-[1.6fr_1fr]">
        <Panel
          title="Spending by month"
          description="Paid orders, last 12 months"
        >
          <MonthlyBars
            caption="Spending by month"
            data={data.monthly}
            series={[{ key: "spent", label: "Spent" }]}
            format={formatPrice}
          />
        </Panel>
        <Panel
          title="Recent orders"
          action={
            <Link href="/dashboard/user/orders" className={more}>
              See all
            </Link>
          }
        >
          <RecentOrders
            orders={data.recentOrders}
            basePath="/dashboard/user/orders"
            empty="You have not ordered anything yet."
          />
        </Panel>
        <Panel
          title="Recent reviews"
          className="xl:col-span-2"
          action={
            <Link href="/dashboard/user/reviews" className={more}>
              See all
            </Link>
          }
        >
          {data.recentReviews.length ? (
            <ul className="grid gap-5 md:grid-cols-3">
              {data.recentReviews.map((review) => (
                <li key={review._id} className="space-y-1.5">
                  <Rating value={review.rating} />
                  <p className="line-clamp-3">{review.comment}</p>
                  <p className="text-sm text-muted-foreground">
                    {review.listing?.title}
                  </p>
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-muted-foreground">
              After an order is delivered, you can review it.
            </p>
          )}
        </Panel>
      </div>
    </>
  )
}
