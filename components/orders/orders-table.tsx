"use client"

import Image from "next/image"
import Link from "next/link"
import { keepPreviousData, useQuery } from "@tanstack/react-query"
import { PackageIcon } from "lucide-react"

import { DataTable, type Column } from "@/components/dashboard/data-table"
import {
  orderStatusOptions,
  StatusBadge,
} from "@/components/dashboard/status-badge"
import { FilterSelect, Toolbar } from "@/components/dashboard/toolbar"
import { buttonVariants } from "@/components/ui/button"
import { useQueryParams } from "@/hooks/use-query-params"
import { api, type PageMeta } from "@/lib/api"
import { formatDate, formatPrice, shortId } from "@/lib/format"
import type { Order } from "@/lib/types"

export function OrderTitle({ order, href }: { order: Order; href: string }) {
  return (
    <span className="flex items-center gap-3">
      <span className="relative aspect-4/3 w-14 shrink-0 overflow-hidden rounded-md bg-muted">
        <Image
          src={order.listing.image}
          alt=""
          fill
          sizes="56px"
          className="object-cover"
        />
      </span>
      <span className="min-w-0">
        <Link
          href={href}
          className="line-clamp-1 font-semibold hover:underline"
        >
          {order.listing.title}
        </Link>
        <span className="text-sm text-muted-foreground">
          #{shortId(order._id)}
        </span>
      </span>
    </span>
  )
}

export function OrderState({ order }: { order: Order }) {
  return (
    <span className="inline-flex flex-wrap gap-1">
      <StatusBadge kind="order" status={order.status} />
      {order.refund &&
        ["requested", "processing"].includes(order.refund.status) && (
          <StatusBadge kind="review" status={order.refund.status} />
        )}
    </span>
  )
}

// Orders of the current account: what they bought, or what they sold.
export function OrdersTable({
  mode,
  basePath,
}: {
  mode: "purchases" | "sales"
  basePath: string
}) {
  const { values, set, hrefForPage } = useQueryParams("status")
  const isSales = mode === "sales"
  const query = useQuery({
    queryKey: ["orders", mode, values],
    queryFn: () =>
      api<Order[], PageMeta>(isSales ? "/seller/orders" : "/orders", {
        query: values,
      }),
    placeholderData: keepPreviousData,
  })

  const columns: Column<Order>[] = [
    {
      header: "Item",
      isTitle: true,
      cell: (order) => (
        <OrderTitle order={order} href={`${basePath}/${order._id}`} />
      ),
    },
    isSales
      ? {
          header: "Buyer",
          cell: (order) => (
            <>
              <span className="block">{order.shippingAddress.fullName}</span>
              <span className="text-muted-foreground">
                {order.shippingAddress.phone}
              </span>
            </>
          ),
        }
      : {
          header: "Seller",
          cell: (order) => order.seller?.businessName || order.seller?.name,
        },
    { header: "Date", cell: (order) => formatDate(order.createdAt) },
    {
      header: "Amount",
      align: "right",
      cell: (order) => formatPrice(order.amount),
    },
    {
      header: "Payment",
      cell: (order) => (
        <StatusBadge kind="payment" status={order.paymentStatus} />
      ),
    },
    { header: "Order", cell: (order) => <OrderState order={order} /> },
    {
      header: "Actions",
      isActions: true,
      align: "right",
      cell: (order) => (
        <Link
          href={`${basePath}/${order._id}`}
          aria-label={`Open order of ${order.listing.title}`}
          className={buttonVariants({ variant: "secondary", size: "sm" })}
        >
          {isSales && order.status === "confirmed" ? "Ship" : "Open"}
        </Link>
      ),
    },
  ]

  return (
    <>
      <Toolbar>
        <FilterSelect
          label="Order status"
          value={values.status}
          options={
            // Sellers never see orders that were not paid.
            isSales
              ? orderStatusOptions.filter(
                  ({ value }) => value !== "pending" && value !== "cancelled"
                )
              : orderStatusOptions
          }
          onChange={(status) => set({ status })}
        />
      </Toolbar>
      <DataTable
        caption={isSales ? "Sales" : "Orders"}
        columns={columns}
        query={query}
        rowKey={({ _id }) => _id}
        hrefForPage={hrefForPage}
        empty={{
          icon: PackageIcon,
          title: values.status
            ? "No orders with this status"
            : isSales
              ? "No sales yet"
              : "You have not ordered anything yet",
          description: values.status
            ? "Choose another status to see more."
            : isSales
              ? "When a buyer pays for one of your items, it shows up here."
              : "Your orders and their delivery status will be listed here.",
          action: !isSales && !values.status && (
            <Link href="/listings" className={buttonVariants()}>
              Browse listings
            </Link>
          ),
        }}
      />
    </>
  )
}
