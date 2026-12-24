import {
  BanIcon,
  CheckIcon,
  ClockIcon,
  PauseIcon,
  RotateCcwIcon,
  TagIcon,
  TruckIcon,
  XIcon,
  type LucideIcon,
} from "lucide-react"

import { Badge } from "@/components/ui/badge"
import { cn } from "@/lib/utils"

type Tone = "good" | "waiting" | "bad" | "neutral"
type Style = { label: string; tone: Tone; icon: LucideIcon }

const tones: Record<Tone, string> = {
  good: "bg-success-soft text-success",
  waiting: "bg-secondary text-secondary-foreground",
  bad: "bg-destructive/10 text-destructive dark:bg-destructive/20",
  neutral: "bg-muted text-muted-foreground",
}

const listing: Record<string, Style> = {
  pending: { label: "In review", tone: "waiting", icon: ClockIcon },
  active: { label: "On sale", tone: "good", icon: TagIcon },
  approved: { label: "Paused", tone: "neutral", icon: PauseIcon },
  rejected: { label: "Rejected", tone: "bad", icon: XIcon },
  sold: { label: "Sold", tone: "neutral", icon: CheckIcon },
}
const order: Record<string, Style> = {
  pending: { label: "Not paid yet", tone: "waiting", icon: ClockIcon },
  confirmed: { label: "Confirmed", tone: "waiting", icon: CheckIcon },
  shipped: { label: "Shipped", tone: "waiting", icon: TruckIcon },
  delivered: { label: "Delivered", tone: "good", icon: CheckIcon },
  cancelled: { label: "Cancelled", tone: "neutral", icon: XIcon },
  refunded: { label: "Refunded", tone: "neutral", icon: RotateCcwIcon },
}
const payment: Record<string, Style> = {
  unpaid: { label: "Unpaid", tone: "waiting", icon: ClockIcon },
  pending: { label: "Pending", tone: "waiting", icon: ClockIcon },
  paid: { label: "Paid", tone: "good", icon: CheckIcon },
  failed: { label: "Failed", tone: "bad", icon: XIcon },
  refunded: { label: "Refunded", tone: "neutral", icon: RotateCcwIcon },
}
const review: Record<string, Style> = {
  pending: { label: "Waiting for review", tone: "waiting", icon: ClockIcon },
  requested: { label: "Refund requested", tone: "waiting", icon: ClockIcon },
  processing: { label: "Refund in progress", tone: "waiting", icon: ClockIcon },
  approved: { label: "Approved", tone: "good", icon: CheckIcon },
  rejected: { label: "Rejected", tone: "bad", icon: XIcon },
}
const account: Record<string, Style> = {
  active: { label: "Active", tone: "good", icon: CheckIcon },
  suspended: { label: "Suspended", tone: "bad", icon: PauseIcon },
  banned: { label: "Banned", tone: "bad", icon: BanIcon },
}

const kinds = { listing, order, payment, review, account }

// Always an icon and a word, never colour alone.
export function StatusBadge({
  kind,
  status,
}: {
  kind: keyof typeof kinds
  status: string
}) {
  const style = kinds[kind][status]
  if (!style) return <Badge variant="outline">{status}</Badge>
  const { label, tone, icon: Icon } = style
  return (
    <Badge className={cn("h-6 rounded-md", tones[tone])}>
      <Icon aria-hidden />
      {label}
    </Badge>
  )
}

const optionsOf = (styles: Record<string, Style>, all: string) => [
  { value: "", label: all },
  ...Object.entries(styles).map(([value, { label }]) => ({ value, label })),
]
export const listingStatusOptions = optionsOf(listing, "Every status")
export const orderStatusOptions = optionsOf(order, "Every order status")
export const orderPaymentOptions = optionsOf(
  Object.fromEntries(
    Object.entries(payment).filter(([key]) => key !== "pending")
  ),
  "Every payment status"
)
export const paymentStatusOptions = optionsOf(
  Object.fromEntries(
    Object.entries(payment).filter(([key]) => key !== "unpaid")
  ),
  "Every status"
)
