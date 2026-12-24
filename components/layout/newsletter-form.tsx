"use client"

import { toast } from "sonner"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"

// The brief asks for the interface only, so nothing is sent or stored.
export function NewsletterForm() {
  return (
    <form
      className="flex gap-2"
      onSubmit={(event) => {
        event.preventDefault()
        event.currentTarget.reset()
        toast.info(
          "The newsletter has not started yet. Your email was not saved."
        )
      }}
    >
      <Input
        type="email"
        required
        aria-label="Email for the newsletter"
        placeholder="you@example.com"
        className="border-ink-muted bg-transparent text-ink-foreground placeholder:text-ink-muted dark:bg-transparent"
      />
      <Button
        type="submit"
        className="bg-tag text-tag-foreground hover:bg-tag/90"
      >
        Subscribe
      </Button>
    </form>
  )
}
