import { CheckIcon } from "lucide-react"

import { formatDateTime } from "@/lib/format"
import type { Order, OrderStatus } from "@/lib/types"
import { cn } from "@/lib/utils"

const labels: Record<OrderStatus, string> = {
  pending: "Order placed",
  confirmed: "Payment confirmed",
  shipped: "Shipped by the seller",
  delivered: "Delivered",
  cancelled: "Cancelled",
  refunded: "Refunded",
}
const normalSteps: OrderStatus[] = [
  "pending",
  "confirmed",
  "shipped",
  "delivered",
]

export function OrderTimeline({ order }: { order: Order }) {
  const done = order.timeline ?? []
  const isClosed = ["cancelled", "refunded"].includes(order.status)
  const upcoming = isClosed
    ? []
    : normalSteps.filter((step) => !done.some(({ status }) => status === step))

  return (
    <ol className="space-y-0">
      {[
        ...done,
        ...upcoming.map((status) => ({ status, at: null, by: undefined })),
      ].map(({ status, at, by }, index, steps) => (
        <li
          key={`${status}-${index}`}
          className="relative flex gap-3 pb-5 last:pb-0"
        >
          {index < steps.length - 1 && (
            <span
              aria-hidden
              className={cn(
                "absolute top-6 bottom-0 left-[0.6875rem] w-0.5",
                steps[index + 1].at ? "bg-primary" : "bg-border"
              )}
            />
          )}
          <span
            aria-hidden
            className={cn(
              "mt-0.5 flex size-6 shrink-0 items-center justify-center rounded-full border-2",
              at
                ? "border-primary bg-primary text-primary-foreground"
                : "border-input"
            )}
          >
            {at && <CheckIcon className="size-3.5" strokeWidth={3} />}
          </span>
          <span className={cn(!at && "text-muted-foreground")}>
            <span className="block font-semibold">{labels[status]}</span>
            <span className="text-sm text-muted-foreground">
              {at ? formatDateTime(at) : "Not yet"}
              {status === "delivered" && by && `, marked by the ${by}`}
            </span>
          </span>
        </li>
      ))}
    </ol>
  )
}
