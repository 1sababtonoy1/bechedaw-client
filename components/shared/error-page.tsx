"use client"

import { useEffect } from "react"
import Link from "next/link"

import { MessagePage } from "@/components/shared/message-page"
import { Button, buttonVariants } from "@/components/ui/button"

export function ErrorPage({
  error,
  retry,
}: {
  error: unknown
  retry: () => void
}) {
  useEffect(() => {
    console.error(error)
  }, [error])

  return (
    <MessagePage
      tag="Oops"
      title="This page did not load"
      description="Something failed on our side. Your account and orders are not affected. Try again, or go back to the homepage."
    >
      <Button size="lg" onClick={retry}>
        Try again
      </Button>
      <Link
        href="/"
        className={buttonVariants({ size: "lg", variant: "outline" })}
      >
        Go to the homepage
      </Link>
    </MessagePage>
  )
}
