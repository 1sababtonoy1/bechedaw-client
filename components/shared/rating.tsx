import { StarIcon } from "lucide-react"

import { cn } from "@/lib/utils"

export function Rating({
  value,
  className,
}: {
  value: number
  className?: string
}) {
  return (
    <span
      role="img"
      aria-label={`${value} out of 5`}
      className={cn("inline-flex gap-0.5", className)}
    >
      {[1, 2, 3, 4, 5].map((star) => (
        <StarIcon
          key={star}
          aria-hidden
          className={cn(
            "size-4",
            star <= Math.round(value)
              ? "fill-primary text-primary"
              : "text-input"
          )}
        />
      ))}
    </span>
  )
}
