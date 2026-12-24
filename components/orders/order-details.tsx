"use client"

import { useState } from "react"
import Image from "next/image"
import Link from "next/link"
import { useQuery } from "@tanstack/react-query"
import { DownloadIcon } from "lucide-react"

import { PageTitle } from "@/components/dashboard/page-title"
import { Panel } from "@/components/dashboard/panel"
import { StatusBadge } from "@/components/dashboard/status-badge"
import { ConditionBadge } from "@/components/listings/condition-badge"
import { OrderTimeline } from "@/components/orders/order-timeline"
import { ReviewDialog } from "@/components/reviews/review-dialog"
import { ConfirmDialog } from "@/components/shared/confirm-dialog"
import { LoadError } from "@/components/shared/load-error"
import { Rating } from "@/components/shared/rating"
import { ReasonDialog } from "@/components/shared/reason-dialog"
import { SubmitButton } from "@/components/shared/submit-button"
import { Button, buttonVariants } from "@/components/ui/button"
import { Skeleton } from "@/components/ui/skeleton"
import { useAction } from "@/hooks/use-action"
import { api } from "@/lib/api"
import { formatDate, formatPrice, shortId } from "@/lib/format"
import { downloadReceipt } from "@/lib/receipt"
import type { Order } from "@/lib/types"

type Mode = "buyer" | "seller" | "admin"

const paths: Record<Mode, string> = {
  buyer: "/orders",
  seller: "/seller/orders",
  admin: "/admin/orders",
}
const reload = [["orders"], ["analytics"], ["payments"], ["listings"]]
const REFUND_DAYS = 7

const isOpenRefund = (order: Order) =>
  ["requested", "processing"].includes(order.refund?.status ?? "")

function canRequestRefund(order: Order) {
  if (order.paymentStatus !== "paid" || order.refund) return false
  if (!order.deliveredAt) return true
  const end =
    new Date(order.deliveredAt).getTime() + REFUND_DAYS * 24 * 60 * 60 * 1000
  return end > Date.now()
}

function BuyerActions({ order }: { order: Order }) {
  const [dialog, setDialog] = useState<
    "cancel" | "deliver" | "refund" | "review" | null
  >(null)
  const close = () => setDialog(null)
  const path = `/orders/${order._id}`
  const pay = useAction(
    async () => {
      const { data } = await api<{ url: string }>(`${path}/payment-link`)
      window.location.assign(data.url)
      return {}
    },
    { reload: [] }
  )
  const cancel = useAction(() => api(`${path}/cancel`, { method: "PATCH" }), {
    reload,
    onDone: close,
  })
  const deliver = useAction(() => api(`${path}/deliver`, { method: "PATCH" }), {
    reload,
    // The next thing to do after receiving an item.
    onDone: () => setDialog("review"),
  })
  const refund = useAction(
    (reason: string) =>
      api(`${path}/refund-request`, { method: "POST", body: { reason } }),
    { reload, onDone: close }
  )

  return (
    <>
      {order.status === "pending" && (
        <>
          <SubmitButton
            type="button"
            isPending={pay.isPending}
            onClick={() => pay.mutate()}
          >
            Continue to payment
          </SubmitButton>
          <Button variant="outline" onClick={() => setDialog("cancel")}>
            Cancel order
          </Button>
        </>
      )}
      {order.status === "shipped" && !isOpenRefund(order) && (
        <Button onClick={() => setDialog("deliver")}>Mark as Delivered</Button>
      )}
      {order.status === "delivered" && !order.isReviewed && (
        <Button onClick={() => setDialog("review")}>Leave a Review</Button>
      )}
      {canRequestRefund(order) && (
        <Button variant="outline" onClick={() => setDialog("refund")}>
          Request refund
        </Button>
      )}

      <ConfirmDialog
        open={dialog === "cancel"}
        onOpenChange={close}
        title="Cancel this order?"
        description="You have not paid yet. The item goes back on sale and another buyer can take it."
        confirmLabel="Cancel order"
        isPending={cancel.isPending}
        onConfirm={() => cancel.mutate()}
      />
      <ConfirmDialog
        open={dialog === "deliver"}
        onOpenChange={close}
        title="Did the item arrive?"
        description={`Confirm only if you have it in your hands. You can still request a refund for ${REFUND_DAYS} days.`}
        confirmLabel="Mark as delivered"
        destructive={false}
        isPending={deliver.isPending}
        onConfirm={() => deliver.mutate()}
      />
      <ReasonDialog
        open={dialog === "refund"}
        onOpenChange={close}
        title="Request a refund"
        description="An admin reads your reason and decides. The seller sees the request too."
        label="What went wrong?"
        confirmLabel="Send request"
        minLength={10}
        maxLength={500}
        isPending={refund.isPending}
        onConfirm={(reason) => refund.mutate(reason)}
      />
      <ReviewDialog
        order={order}
        open={dialog === "review"}
        onOpenChange={(open) => !open && close()}
      />
    </>
  )
}

function SellerActions({ order }: { order: Order }) {
  const [dialog, setDialog] = useState<"ship" | "deliver" | null>(null)
  const move = useAction(
    (step: "ship" | "deliver") =>
      api(`/seller/orders/${order._id}/${step}`, { method: "PATCH" }),
    { reload, onDone: () => setDialog(null) }
  )
  if (isOpenRefund(order)) return null

  return (
    <>
      {order.status === "confirmed" && (
        <Button onClick={() => setDialog("ship")}>Mark as shipped</Button>
      )}
      {order.status === "shipped" && (
        <Button onClick={() => setDialog("deliver")}>Mark as delivered</Button>
      )}
      <ConfirmDialog
        open={dialog === "ship"}
        onOpenChange={() => setDialog(null)}
        title="Is the parcel on its way?"
        description="The buyer gets a notification that the item was shipped."
        confirmLabel="Mark as shipped"
        destructive={false}
        isPending={move.isPending}
        onConfirm={() => move.mutate("ship")}
      />
      <ConfirmDialog
        open={dialog === "deliver"}
        onOpenChange={() => setDialog(null)}
        title="Did the buyer receive it?"
        description="The buyer is told, and can review the order or ask for a refund."
        confirmLabel="Mark as delivered"
        destructive={false}
        isPending={move.isPending}
        onConfirm={() => move.mutate("deliver")}
      />
    </>
  )
}

function AdminRefundActions({ order }: { order: Order }) {
  const [dialog, setDialog] = useState<"approve" | "reject" | null>(null)
  const decide = useAction(
    (body: { decision: "approve" | "reject"; note?: string }) =>
      api(`/admin/orders/${order._id}/refund`, { method: "PATCH", body }),
    { reload, onDone: () => setDialog(null) }
  )
  return (
    <div className="flex flex-wrap gap-2 pt-1">
      <Button onClick={() => setDialog("approve")}>Approve refund</Button>
      <Button variant="outline" onClick={() => setDialog("reject")}>
        Reject request
      </Button>
      <ConfirmDialog
        open={dialog === "approve"}
        onOpenChange={() => setDialog(null)}
        title={`Refund ${formatPrice(order.amount)}?`}
        description="Stripe returns the money to the buyer's card. This cannot be undone."
        confirmLabel="Approve refund"
        isPending={decide.isPending}
        onConfirm={() => decide.mutate({ decision: "approve" })}
      />
      <ReasonDialog
        open={dialog === "reject"}
        onOpenChange={() => setDialog(null)}
        title="Reject this refund request?"
        description="The buyer reads your reason. They cannot ask again for this order."
        confirmLabel="Reject request"
        destructive
        isPending={decide.isPending}
        onConfirm={(note) => decide.mutate({ decision: "reject", note })}
      />
    </div>
  )
}

function RefundPanel({ order, mode }: { order: Order; mode: Mode }) {
  const { refund } = order
  if (!refund) return null
  return (
    <Panel
      title="Refund"
      action={<StatusBadge kind="review" status={refund.status} />}
    >
      <div className="space-y-3">
        <p>
          <span className="text-muted-foreground">
            Requested {formatDate(refund.requestedAt)}:
          </span>{" "}
          {refund.reason}
        </p>
        {refund.adminNote && (
          <p>
            <span className="text-muted-foreground">Admin:</span>{" "}
            {refund.adminNote}
          </p>
        )}
        {isOpenRefund(order) &&
          (mode === "admin" ? (
            <AdminRefundActions order={order} />
          ) : (
            <p className="text-sm text-muted-foreground">
              {mode === "seller"
                ? "Do not ship this item until an admin has decided."
                : "An admin is looking at it. You get a notification with the decision."}
            </p>
          ))}
      </div>
    </Panel>
  )
}

function Person({
  title,
  name,
  lines,
}: {
  title: string
  name?: string
  lines: (string | null | undefined)[]
}) {
  return (
    <Panel title={title}>
      <p className="font-semibold">{name ?? "Former member"}</p>
      {lines.filter(Boolean).map((line) => (
        <p key={line} className="break-words text-muted-foreground">
          {line}
        </p>
      ))}
    </Panel>
  )
}

export function OrderDetails({
  id,
  mode,
  backHref,
}: {
  id: string
  mode: Mode
  backHref: string
}) {
  const {
    data: order,
    error,
    isPending,
    refetch,
  } = useQuery({
    queryKey: ["orders", mode, "details", id],
    queryFn: async () => (await api<Order>(`${paths[mode]}/${id}`)).data,
  })
  const receipt = useAction(
    async (current: Order) => {
      await downloadReceipt(current)
      return { message: "Receipt downloaded" }
    },
    { reload: [] }
  )

  if (isPending) {
    return (
      <div role="status" aria-label="Loading order" className="space-y-6">
        <Skeleton className="h-9 w-64" />
        <div className="grid gap-5 xl:grid-cols-[1.6fr_1fr]">
          <Skeleton className="h-72 rounded-xl" />
          <Skeleton className="h-72 rounded-xl" />
        </div>
      </div>
    )
  }
  if (error) {
    return (
      <LoadError
        title="The order did not load"
        error={error}
        onRetry={refetch}
      />
    )
  }

  const { shippingAddress: address, payment } = order
  const wasPaid = ["paid", "refunded"].includes(order.paymentStatus)

  return (
    <>
      <PageTitle
        title={`Order #${shortId(order._id)}`}
        description={`Placed ${formatDate(order.createdAt)}`}
      >
        <Link href={backHref} className={buttonVariants({ variant: "ghost" })}>
          All orders
        </Link>
        {wasPaid && (
          <SubmitButton
            type="button"
            variant="outline"
            isPending={receipt.isPending}
            onClick={() => receipt.mutate(order)}
          >
            <DownloadIcon />
            Download receipt
          </SubmitButton>
        )}
        {mode === "buyer" && <BuyerActions order={order} />}
        {mode === "seller" && <SellerActions order={order} />}
      </PageTitle>

      <div className="grid items-start gap-5 xl:grid-cols-[1.6fr_1fr]">
        <div className="space-y-5">
          <Panel
            title="Item"
            action={<StatusBadge kind="order" status={order.status} />}
          >
            <div className="flex flex-col gap-4 sm:flex-row">
              <div className="relative aspect-4/3 w-full shrink-0 overflow-hidden rounded-lg bg-muted sm:w-48">
                <Image
                  src={order.listing.image}
                  alt=""
                  fill
                  sizes="(min-width: 640px) 192px, 100vw"
                  className="object-cover"
                />
              </div>
              <div className="space-y-2">
                <p className="text-xl leading-snug font-bold">
                  {order.listing.title}
                </p>
                <ConditionBadge condition={order.listing.condition} />
                <p className="text-muted-foreground">
                  {order.listing.location}
                </p>
                <p className="text-2xl font-bold">
                  {formatPrice(order.amount)}
                </p>
              </div>
            </div>
          </Panel>
          <RefundPanel order={order} mode={mode} />
          {order.review && (
            <Panel title={mode === "buyer" ? "Your review" : "Buyer's review"}>
              <Rating value={order.review.rating} />
              <p className="mt-2">{order.review.comment}</p>
            </Panel>
          )}
          <Panel title="Payment">
            <dl className="grid gap-x-6 gap-y-3 sm:grid-cols-2">
              <div>
                <dt className="text-sm text-muted-foreground">Status</dt>
                <dd>
                  <StatusBadge kind="payment" status={order.paymentStatus} />
                </dd>
              </div>
              <div>
                <dt className="text-sm text-muted-foreground">Amount</dt>
                <dd>{formatPrice(order.amount)}</dd>
              </div>
              {payment && wasPaid && (
                <>
                  <div className="min-w-0">
                    <dt className="text-sm text-muted-foreground">
                      Transaction ID
                    </dt>
                    <dd className="break-all">{payment.transactionId}</dd>
                  </div>
                  <div>
                    <dt className="text-sm text-muted-foreground">Paid on</dt>
                    <dd>{formatDate(payment.paidAt ?? payment.createdAt)}</dd>
                  </div>
                </>
              )}
            </dl>
          </Panel>
        </div>

        <div className="space-y-5">
          <Panel title="Progress">
            <OrderTimeline order={order} />
          </Panel>
          {mode !== "buyer" && (
            <Person
              title="Buyer"
              name={order.buyer?.name}
              lines={[order.buyer?.email]}
            />
          )}
          {mode !== "seller" && (
            <Person
              title="Seller"
              name={order.seller?.businessName || order.seller?.name}
              lines={[order.seller?.phone, order.seller?.email]}
            />
          )}
          <Person
            title="Delivery address"
            name={address.fullName}
            lines={[address.phone, address.address, address.city, address.note]}
          />
        </div>
      </div>
    </>
  )
}
