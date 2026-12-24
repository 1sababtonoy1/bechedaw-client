"use client"

import { useState } from "react"
import Link from "next/link"
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import { toast } from "sonner"

import { HangingTag } from "@/components/brand/hanging-tag"
import { OrderSummary } from "@/components/orders/order-summary"
import { ConfirmDialog } from "@/components/shared/confirm-dialog"
import { LoadError } from "@/components/shared/load-error"
import { SubmitButton } from "@/components/shared/submit-button"
import { Button, buttonVariants } from "@/components/ui/button"
import { Skeleton } from "@/components/ui/skeleton"
import { api, errorMessage } from "@/lib/api"
import { useSession } from "@/lib/auth-client"
import { orderQuery } from "@/lib/queries"
import { accountLinks } from "@/lib/roles"
import type { Order } from "@/lib/types"

// What the page says depends on the stored order, not on the address the
// browser came from. Reading the order also makes the API ask Stripe again.
function messageFor(order: Order) {
  if (order.paymentStatus === "paid") {
    return {
      tag: "Paid",
      title: "Your order is confirmed",
      text: "The seller has been told to ship it. You will get a notification when it is on its way.",
    }
  }
  if (order.paymentStatus === "refunded") {
    return {
      tag: "Refunded",
      title: "This order was refunded",
      text: "The money is on its way back to your card.",
    }
  }
  if (order.status === "pending") {
    return {
      tag: "Not paid",
      title: "Your payment is not finished",
      text: "You have not been charged. We are holding the item for a short time, so you can still pay.",
    }
  }
  return {
    tag: "Closed",
    title: "This order was cancelled",
    text: "It was not paid in time or was cancelled. If a payment still arrived, it is returned to your card automatically.",
  }
}

function PendingActions({ order }: { order: Order }) {
  const queryClient = useQueryClient()
  const [isConfirming, setIsConfirming] = useState(false)
  const refresh = () =>
    Promise.all([
      queryClient.invalidateQueries({ queryKey: ["orders"] }),
      queryClient.invalidateQueries({ queryKey: ["listings"] }),
    ])
  const resume = useMutation({
    mutationFn: () => api<{ url: string }>(`/orders/${order._id}/payment-link`),
    onSuccess: ({ data }) => window.location.assign(data.url),
    onError: (error) => {
      toast.error(errorMessage(error))
      return refresh()
    },
  })
  const cancel = useMutation({
    mutationFn: () => api(`/orders/${order._id}/cancel`, { method: "PATCH" }),
    onSuccess: ({ message }) => toast.success(message),
    onError: (error) => toast.error(errorMessage(error)),
    onSettled: () => {
      setIsConfirming(false)
      return refresh()
    },
  })

  return (
    <>
      <SubmitButton
        type="button"
        size="lg"
        isPending={resume.isPending || resume.isSuccess}
        onClick={() => resume.mutate()}
      >
        Continue to payment
      </SubmitButton>
      <Button size="lg" variant="outline" onClick={() => setIsConfirming(true)}>
        Cancel order
      </Button>
      <ConfirmDialog
        open={isConfirming}
        onOpenChange={setIsConfirming}
        title="Cancel this order?"
        description="The item goes back on sale and another buyer can take it."
        confirmLabel="Cancel order"
        isPending={cancel.isPending}
        onConfirm={() => cancel.mutate()}
      />
    </>
  )
}

export function PaymentResult({ orderId }: { orderId: string }) {
  const { data: session } = useSession()
  const {
    data: order,
    error,
    isPending,
    refetch,
  } = useQuery(orderQuery(orderId))

  if (isPending) {
    return (
      <div
        role="status"
        aria-label="Checking your payment"
        className="space-y-4"
      >
        <p className="text-lg text-muted-foreground">Checking your payment…</p>
        <Skeleton className="h-12 max-w-lg" />
        <Skeleton className="h-48 max-w-lg rounded-xl" />
      </div>
    )
  }
  if (error) {
    return (
      <LoadError
        title="Your order did not load"
        error={error}
        onRetry={refetch}
      />
    )
  }

  const { tag, title, text } = messageFor(order)
  const orders = session
    ? accountLinks(session.user).find(({ label }) => label === "My orders")
    : undefined
  return (
    <div className="grid gap-8 md:grid-cols-[auto_1fr] md:gap-16">
      <div className="-mt-10 sm:-mt-14">
        <HangingTag>
          <p className="text-4xl leading-none font-extrabold font-stretch-90%">
            {tag}
          </p>
        </HangingTag>
      </div>
      <div className="max-w-xl space-y-6">
        <div className="space-y-2">
          <h1 className="text-4xl leading-tight font-extrabold font-stretch-115%">
            {title}
          </h1>
          <p className="text-lg text-muted-foreground">{text}</p>
        </div>
        <OrderSummary
          title={order.listing.title}
          image={order.listing.image}
          condition={order.listing.condition}
          seller={order.seller?.businessName || order.seller?.name}
          amount={order.amount}
        />
        {order.payment && order.paymentStatus === "paid" && (
          <p className="text-sm break-all text-muted-foreground">
            Transaction ID: {order.payment.transactionId}
          </p>
        )}
        <div className="flex flex-wrap gap-3">
          {order.status === "pending" ? (
            <PendingActions order={order} />
          ) : (
            <>
              {orders && (
                <Link
                  href={orders.href}
                  className={buttonVariants({ size: "lg" })}
                >
                  See my orders
                </Link>
              )}
              <Link
                href="/listings"
                className={buttonVariants({ size: "lg", variant: "outline" })}
              >
                Keep browsing
              </Link>
            </>
          )}
        </div>
      </div>
    </div>
  )
}
