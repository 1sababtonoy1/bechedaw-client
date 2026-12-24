import { cn } from "@/lib/utils"
import { formatPrice } from "@/lib/format"

// Every price on the site is shown on this tag. Size it with font size.
export function PriceTag({
  price,
  className,
}: {
  price: number
  className?: string
}) {
  return (
    <span
      className={cn(
        "inline-block bg-tag tag-shape py-1 text-lg leading-tight font-bold text-tag-foreground font-stretch-90% tabular-nums",
        className
      )}
    >
      {formatPrice(price)}
    </span>
  )
}
