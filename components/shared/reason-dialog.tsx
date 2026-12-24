"use client"

import { useState } from "react"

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
import { Textarea } from "@/components/ui/textarea"

type ReasonFormProps = {
  title: string
  description: string
  label?: string
  confirmLabel: string
  minLength?: number
  maxLength?: number
  destructive?: boolean
  isPending: boolean
  onConfirm: (reason: string) => void
}

function ReasonForm({
  title,
  description,
  label = "Reason",
  confirmLabel,
  minLength = 5,
  maxLength = 300,
  destructive = false,
  isPending,
  onConfirm,
  onCancel,
}: ReasonFormProps & { onCancel: () => void }) {
  const [reason, setReason] = useState("")
  const [error, setError] = useState<string>()

  function handleSubmit(event: React.FormEvent) {
    event.preventDefault()
    const text = reason.trim()
    if (text.length < minLength) {
      setError(`Write at least ${minLength} characters`)
      return
    }
    setError(undefined)
    onConfirm(text)
  }

  return (
    <form noValidate onSubmit={handleSubmit} className="grid gap-4">
      <DialogHeader>
        <DialogTitle className="text-lg font-bold">{title}</DialogTitle>
        <DialogDescription>{description}</DialogDescription>
      </DialogHeader>
      <FormField id="reason" label={label} error={error}>
        {(field) => (
          <Textarea
            {...field}
            maxLength={maxLength}
            value={reason}
            onChange={(event) => setReason(event.target.value)}
          />
        )}
      </FormField>
      <DialogFooter>
        <Button
          type="button"
          variant="outline"
          disabled={isPending}
          onClick={onCancel}
        >
          Go back
        </Button>
        <SubmitButton
          variant={destructive ? "destructive" : "default"}
          isPending={isPending}
        >
          {confirmLabel}
        </SubmitButton>
      </DialogFooter>
    </form>
  )
}

// Asks for the reason the other person will read. The form is a component of
// its own, so it starts empty each time the dialog opens.
export function ReasonDialog({
  open,
  onOpenChange,
  ...form
}: ReasonFormProps & {
  open: boolean
  onOpenChange: (open: boolean) => void
}) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <ReasonForm {...form} onCancel={() => onOpenChange(false)} />
      </DialogContent>
    </Dialog>
  )
}
