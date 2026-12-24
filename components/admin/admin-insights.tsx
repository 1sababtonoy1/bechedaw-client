"use client"

import Link from "next/link"
import { useQuery } from "@tanstack/react-query"

import { BarList, MonthlyBars } from "@/components/dashboard/charts"
import { OverviewSkeleton } from "@/components/dashboard/overview-skeleton"
import { Panel } from "@/components/dashboard/panel"
import { StatTiles } from "@/components/dashboard/stat-tiles"
import { LoadError } from "@/components/shared/load-error"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { api } from "@/lib/api"
import { formatCount, formatPrice } from "@/lib/format"

type Insights = {
  popularCategories: {
    _id: string
    name: string
    listings: number
    sold: number
  }[]
  sellers: {
    _id: string
    name: string
    businessName?: string
    listings: number
    orders: number
    revenue: number
  }[]
  applications: {
    total: number
    pending: number
    approved: number
    rejected: number
  }
  applicationTrend: { month: string; approved: number; rejected: number }[]
}

export function AdminInsights() {
  const { data, error, isPending, refetch } = useQuery({
    queryKey: ["analytics", "admin", "insights"],
    queryFn: async () =>
      (await api<Insights>("/admin/analytics/insights")).data,
  })
  if (isPending) return <OverviewSkeleton />
  if (error) {
    return (
      <LoadError
        title="Analytics did not load"
        error={error}
        onRetry={refetch}
      />
    )
  }
  const { applications } = data
  const base = "/dashboard/admin/sellers?view=applications"

  return (
    <>
      <StatTiles
        stats={[
          {
            label: "Seller applications",
            value: formatCount(applications.total),
            href: base,
          },
          {
            label: "Waiting for review",
            value: formatCount(applications.pending),
            href: `${base}&status=pending`,
          },
          {
            label: "Approved",
            value: formatCount(applications.approved),
            href: `${base}&status=approved`,
          },
          {
            label: "Rejected",
            value: formatCount(applications.rejected),
            href: `${base}&status=rejected`,
          },
        ]}
      />
      <div className="grid items-start gap-5 xl:grid-cols-2">
        <Panel
          title="Popular categories"
          description="By number of listings, sold items included"
        >
          <BarList
            items={data.popularCategories.map(({ name, listings, sold }) => ({
              label: name,
              value: listings,
              detail: `${sold} sold`,
            }))}
            empty="There are no listings yet."
          />
        </Panel>
        <Panel
          title="Application decisions by month"
          description="Last 12 months"
        >
          <MonthlyBars
            caption="Application decisions by month"
            data={data.applicationTrend}
            series={[
              { key: "approved", label: "Approved" },
              { key: "rejected", label: "Rejected" },
            ]}
          />
        </Panel>
        <Panel
          title="Sellers by revenue"
          description="The top 10, refunds not counted"
          className="xl:col-span-2"
        >
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Seller</TableHead>
                <TableHead className="text-right">Listings</TableHead>
                <TableHead className="text-right">Orders</TableHead>
                <TableHead className="text-right">Revenue</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {data.sellers.map((seller) => (
                <TableRow key={seller._id}>
                  <TableCell>
                    <Link
                      href={`/dashboard/admin/sellers/${seller._id}`}
                      className="font-semibold hover:underline"
                    >
                      {seller.businessName || seller.name}
                    </Link>
                  </TableCell>
                  <TableCell className="text-right tabular-nums">
                    {formatCount(seller.listings)}
                  </TableCell>
                  <TableCell className="text-right tabular-nums">
                    {formatCount(seller.orders)}
                  </TableCell>
                  <TableCell className="text-right tabular-nums">
                    {formatPrice(seller.revenue)}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </Panel>
      </div>
    </>
  )
}
