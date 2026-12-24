"use client"

import Link from "next/link"
import { keepPreviousData, useQuery } from "@tanstack/react-query"
import { BanknoteIcon } from "lucide-react"

import { DataTable, type Column } from "@/components/dashboard/data-table"
import {
  paymentStatusOptions,
  StatusBadge,
} from "@/components/dashboard/status-badge"
import { StatTiles, StatTilesSkeleton } from "@/components/dashboard/stat-tiles"
import {
  FilterSelect,
  SearchField,
  Toolbar,
} from "@/components/dashboard/toolbar"
import { useQueryParams } from "@/hooks/use-query-params"
import { api, type PageMeta } from "@/lib/api"
import { formatCount, formatDate, formatPrice, shortId } from "@/lib/format"
import type { Person } from "@/lib/types"

type Payment = {
  _id: string
  orderId: string
  transactionId: string
  amount: number
  method: string
  status: string
  createdAt: string
  order: { listing: { title: string } }
  buyer?: Person
  seller?: Person
}

const sources = {
  buyer: { path: "/payments", orders: "", paid: "Paid by you" },
  seller: {
    path: "/seller/payments",
    orders: "/dashboard/seller/sales",
    paid: "Paid to you",
  },
  admin: {
    path: "/admin/transactions",
    orders: "/dashboard/admin/orders",
    paid: "Revenue",
  },
}

export function PaymentsTable({
  mode,
  ordersPath,
}: {
  mode: keyof typeof sources
  ordersPath?: string
}) {
  const { path, orders, paid } = sources[mode]
  const orderBase = ordersPath ?? orders
  const { values, set, hrefForPage } = useQueryParams("status", "search")
  const query = useQuery({
    queryKey: ["payments", mode, values],
    queryFn: () =>
      api<Payment[], PageMeta & { paidAmount: number; refundedAmount: number }>(
        path,
        { query: values }
      ),
    placeholderData: keepPreviousData,
  })
  const person = (role: "buyer" | "seller"): Column<Payment> => ({
    header: role === "buyer" ? "Buyer" : "Seller",
    cell: (payment) => payment[role]?.name ?? "Former member",
  })

  const columns: Column<Payment>[] = [
    {
      header: "Transaction",
      isTitle: true,
      cell: ({ transactionId, order }) => (
        <>
          <span className="block font-semibold">{order.listing.title}</span>
          <span className="text-sm break-all text-muted-foreground">
            {transactionId}
          </span>
        </>
      ),
    },
    {
      header: "Order",
      cell: ({ orderId }) => (
        <Link
          href={`${orderBase}/${orderId}`}
          className="font-medium text-primary underline-offset-4 hover:underline"
        >
          #{shortId(orderId)}
        </Link>
      ),
    },
    ...(mode !== "buyer" ? [person("buyer")] : []),
    ...(mode !== "seller" ? [person("seller")] : []),
    { header: "Date", cell: ({ createdAt }) => formatDate(createdAt) },
    {
      header: "Method",
      cell: ({ method }) => (method === "stripe" ? "Card (Stripe)" : method),
    },
    {
      header: "Status",
      cell: ({ status }) => <StatusBadge kind="payment" status={status} />,
    },
    {
      header: "Amount",
      align: "right",
      cell: ({ amount }) => formatPrice(amount),
    },
  ]
  const meta = query.data?.meta

  return (
    <>
      {meta ? (
        <StatTiles
          stats={[
            { label: paid, value: formatPrice(meta.paidAmount) },
            { label: "Refunded", value: formatPrice(meta.refundedAmount) },
            { label: "Transactions", value: formatCount(meta.total) },
          ]}
        />
      ) : (
        query.isPending && <StatTilesSkeleton count={3} />
      )}
      <Toolbar>
        <SearchField
          label={
            mode === "admin"
              ? "Search by transaction, order ID or person"
              : "Search by transaction or order ID"
          }
          value={values.search}
          onSearch={(search) => set({ search })}
        />
        <FilterSelect
          label="Payment status"
          value={values.status}
          options={paymentStatusOptions}
          onChange={(status) => set({ status })}
        />
      </Toolbar>
      <DataTable
        caption="Payments"
        columns={columns}
        query={query}
        rowKey={({ _id }) => _id}
        hrefForPage={hrefForPage}
        empty={{
          icon: BanknoteIcon,
          title:
            values.search || values.status
              ? "No payment matches"
              : "No payments yet",
          description:
            values.search || values.status
              ? "Try another search or status."
              : "Every card payment is listed here with its transaction ID.",
        }}
      />
    </>
  )
}
