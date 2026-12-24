"use client"

import { useState } from "react"
import { StarIcon } from "lucide-react"

import { FormField } from "@/components/shared/form-field"
import { SubmitButton } from "@/components/shared/submit-button"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { FieldError } from "@/components/ui/field"
import { Textarea } from "@/components/ui/textarea"
import { useAction } from "@/hooks/use-action"
import { api } from "@/lib/api"
import type { Order } from "@/lib/types"
import { cn } from "@/lib/utils"

const words = ["", "Poor", "Fair", "Good", "Very good", "Excellent"]

function ReviewForm({ order, onClose }: { order: Order; onClose: () => void }) {
  const [rating, setRating] = useState(0)
  const [comment, setComment] = useState("")
  const [wasSent, setWasSent] = useState(false)
  const { mutate, isPending } = useAction(
    () =>
      api(`/orders/${order._id}/review`, {
        method: "POST",
        body: { rating, comment: comment.trim() },
      }),
    { reload: [["orders"], ["reviews"], ["analytics"]], onDone: onClose }
  )
  const ratingError = wasSent && !rating ? "Choose a rating" : undefined
  const commentError =
    wasSent && comment.trim().length < 5
      ? "Write at least 5 characters"
      : undefined

  return (
    <form
      noValidate
      className="grid gap-4"
      onSubmit={(event) => {
        event.preventDefault()
        setWasSent(true)
        if (rating && comment.trim().length >= 5) mutate()
      }}
    >
      <DialogHeader>
        <DialogTitle className="text-lg font-bold">Leave a review</DialogTitle>
        <DialogDescription>
          How was buying {order.listing.title}? You can review an order once,
          and everyone can read it.
        </DialogDescription>
      </DialogHeader>
      <fieldset>
        <legend className="mb-1.5 text-sm font-medium">Rating</legend>
        <div className="flex items-center gap-1">
          {[1, 2, 3, 4, 5].map((value) => (
            <label
              key={value}
              className="cursor-pointer rounded-md p-1 has-focus-visible:ring-3 has-focus-visible:ring-ring/50"
            >
              <input
                type="radio"
                name="rating"
                value={value}
                checked={rating === value}
                onChange={() => setRating(value)}
                className="sr-only"
              />
              <span className="sr-only">{`${value} of 5, ${words[value]}`}</span>
              <StarIcon
                aria-hidden
                className={cn(
                  "size-8 transition-transform hover:scale-110",
                  value <= rating ? "fill-primary text-primary" : "text-input"
                )}
              />
            </label>
          ))}
          <span className="ml-2 font-semibold">{words[rating]}</span>
        </div>
        {ratingError && <FieldError>{ratingError}</FieldError>}
      </fieldset>
      <FormField id="comment" label="Your experience" error={commentError}>
        {(field) => (
          <Textarea
            {...field}
            maxLength={500}
            value={comment}
            placeholder="Was the item as described? How was the delivery?"
            onChange={(event) => setComment(event.target.value)}
          />
        )}
      </FormField>
      <DialogFooter>
        <Button type="button" variant="outline" onClick={onClose}>
          Go back
        </Button>
        <SubmitButton isPending={isPending}>Post review</SubmitButton>
      </DialogFooter>
    </form>
  )
}

export function ReviewDialog({
  order,
  open,
  onOpenChange,
}: {
  order: Order
  open: boolean
  onOpenChange: (open: boolean) => void
}) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <ReviewForm order={order} onClose={() => onOpenChange(false)} />
      </DialogContent>
    </Dialog>
  )
}
