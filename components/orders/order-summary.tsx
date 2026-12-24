import Image from "next/image"

import { ConditionBadge } from "@/components/listings/condition-badge"
import { formatPrice } from "@/lib/format"
import type { Condition } from "@/lib/types"

export function OrderSummary({
  title,
  image,
  condition,
  seller,
  amount,
}: {
  title: string
  image: string
  condition: Condition
  seller?: string
  amount: number
}) {
  return (
    <div className="space-y-4 rounded-xl border p-5">
      <div className="flex gap-4">
        <div className="relative aspect-4/3 w-28 shrink-0 overflow-hidden rounded-lg bg-muted">
          <Image
            src={image}
            alt=""
            fill
            sizes="112px"
            className="object-cover"
          />
        </div>
        <div className="min-w-0 space-y-1.5">
          <p className="leading-snug font-bold">{title}</p>
          <ConditionBadge condition={condition} />
          {seller && (
            <p className="truncate text-sm text-muted-foreground">
              Sold by {seller}
            </p>
          )}
        </div>
      </div>
      <dl className="space-y-2 border-t pt-4">
        <div className="flex justify-between">
          <dt className="text-muted-foreground">Item</dt>
          <dd className="tabular-nums">{formatPrice(amount)}</dd>
        </div>
        <div className="flex justify-between text-lg font-bold">
          <dt>Total</dt>
          <dd className="tabular-nums">{formatPrice(amount)}</dd>
        </div>
      </dl>
    </div>
  )
}
