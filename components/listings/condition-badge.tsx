import { Badge } from "@/components/ui/badge"
import { conditionInfo } from "@/lib/conditions"
import type { Condition } from "@/lib/types"
import { cn } from "@/lib/utils"

const styles: Record<Condition, string> = {
  new: "bg-success-soft text-success",
  "like-new": "bg-success-soft text-success",
  used: "bg-secondary text-secondary-foreground",
  refurbished: "bg-secondary text-secondary-foreground",
}

export function ConditionBadge({
  condition,
  className,
}: {
  condition: Condition
  className?: string
}) {
  return (
    <Badge className={cn("h-6 rounded-md", styles[condition], className)}>
      {conditionInfo[condition].label}
    </Badge>
  )
}
