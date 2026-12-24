"use client"

import Link from "next/link"
import { keepPreviousData, useQuery } from "@tanstack/react-query"
import { PackageIcon } from "lucide-react"

import { DataTable, type Column } from "@/components/dashboard/data-table"
import {
  orderPaymentOptions,
  orderStatusOptions,
  StatusBadge,
} from "@/components/dashboard/status-badge"
import {
  FilterSelect,
  SearchField,
  Toolbar,
} from "@/components/dashboard/toolbar"
import { OrderState, OrderTitle } from "@/components/orders/orders-table"
import { buttonVariants } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { useQueryParams } from "@/hooks/use-query-params"
import { api, type PageMeta } from "@/lib/api"
import { formatDate, formatPrice } from "@/lib/format"
import type { Order } from "@/lib/types"

const base = "/dashboard/admin/orders"

// All orders, or those of one buyer or seller on their details page.
export function AdminOrdersTable({
  buyerId,
  sellerId,
}: {
  buyerId?: string
  sellerId?: string
}) {
  const isEmbedded = Boolean(buyerId || sellerId)
  const { values, set, hrefForPage } = useQueryParams(
    "search",
    "status",
    "paymentStatus",
    "refund",
    "from",
    "to"
  )
  const filters = isEmbedded ? { page: values.page } : values
  const query = useQuery({
    queryKey: ["orders", "admin", buyerId, sellerId, filters],
    queryFn: () =>
      api<Order[], PageMeta>("/admin/orders", {
        query: { ...filters, buyer: buyerId, seller: sellerId },
      }),
    placeholderData: keepPreviousData,
  })

  const columns: Column<Order>[] = [
    {
      header: "Item",
      isTitle: true,
      cell: (order) => (
        <OrderTitle order={order} href={`${base}/${order._id}`} />
      ),
    },
    ...(buyerId
      ? []
      : [
          {
            header: "Buyer",
            cell: ({ buyer }: Order) => buyer?.name ?? "Former member",
          },
        ]),
    ...(sellerId
      ? []
      : [
          {
            header: "Seller",
            cell: ({ seller }: Order) => seller?.businessName || seller?.name,
          },
        ]),
    { header: "Date", cell: ({ createdAt }) => formatDate(createdAt) },
    {
      header: "Amount",
      align: "right",
      cell: ({ amount }) => formatPrice(amount),
    },
    {
      header: "Payment",
      cell: ({ paymentStatus }) => (
        <StatusBadge kind="payment" status={paymentStatus} />
      ),
    },
    { header: "Order", cell: (order) => <OrderState order={order} /> },
    {
      header: "Actions",
      isActions: true,
      align: "right",
      cell: (order) => (
        <Link
          href={`${base}/${order._id}`}
          aria-label={`Open order of ${order.listing.title}`}
          className={buttonVariants({
            size: "sm",
            variant:
              order.refund?.status === "requested" ? "default" : "secondary",
          })}
        >
          {order.refund?.status === "requested" ? "Decide" : "Open"}
        </Link>
      ),
    },
  ]

  return (
    <>
      {!isEmbedded && (
        <Toolbar>
          <SearchField
            label="Search by order ID, person or item"
            value={values.search}
            onSearch={(search) => set({ search })}
          />
          <FilterSelect
            label="Order status"
            value={values.status}
            options={orderStatusOptions}
            onChange={(status) => set({ status })}
          />
          <FilterSelect
            label="Payment status"
            value={values.paymentStatus}
            options={orderPaymentOptions}
            onChange={(paymentStatus) => set({ paymentStatus })}
          />
          <FilterSelect
            label="Refund"
            value={values.refund}
            options={[
              { value: "", label: "With or without refund" },
              { value: "requested", label: "Refund requested" },
              { value: "approved", label: "Refund approved" },
              { value: "rejected", label: "Refund rejected" },
            ]}
            onChange={(refund) => set({ refund })}
          />
          {(["from", "to"] as const).map((name) => (
            <div
              key={name}
              className="grid gap-1 sm:flex sm:items-center sm:gap-2"
            >
              <Label htmlFor={`date-${name}`}>
                {name === "from" ? "From" : "To"}
              </Label>
              <Input
                id={`date-${name}`}
                type="date"
                className="w-full sm:w-40"
                value={values[name] ?? ""}
                min={name === "to" ? values.from : undefined}
                max={name === "from" ? values.to : undefined}
                onChange={(event) => set({ [name]: event.target.value })}
              />
            </div>
          ))}
        </Toolbar>
      )}
      <DataTable
        caption="Orders"
        columns={columns}
        query={query}
        rowKey={({ _id }) => _id}
        hrefForPage={hrefForPage}
        empty={{
          icon: PackageIcon,
          title: isEmbedded ? "No orders" : "No order matches",
          description: isEmbedded
            ? "This account has no orders yet."
            : "Try another search or filter.",
        }}
      />
    </>
  )
}
