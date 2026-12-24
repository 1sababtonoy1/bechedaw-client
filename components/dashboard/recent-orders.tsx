import Link from "next/link"

import { StatusBadge } from "@/components/dashboard/status-badge"
import { formatDate, formatPrice } from "@/lib/format"
import type { Order } from "@/lib/types"

export type RecentOrder = Pick<
  Order,
  "_id" | "listing" | "amount" | "status" | "paymentStatus" | "createdAt"
>

export function RecentOrders({
  orders,
  basePath,
  empty,
}: {
  orders: RecentOrder[]
  basePath: string
  empty: string
}) {
  if (!orders.length) return <p className="text-muted-foreground">{empty}</p>
  return (
    <ul className="-my-3 divide-y">
      {orders.map((order) => (
        <li key={order._id} className="flex items-center gap-3 py-3">
          <div className="min-w-0 flex-1">
            <Link
              href={`${basePath}/${order._id}`}
              className="block truncate font-semibold hover:underline"
            >
              {order.listing.title}
            </Link>
            <p className="text-sm text-muted-foreground">
              {formatDate(order.createdAt)}, {formatPrice(order.amount)}
            </p>
          </div>
          <StatusBadge kind="order" status={order.status} />
        </li>
      ))}
    </ul>
  )
}
