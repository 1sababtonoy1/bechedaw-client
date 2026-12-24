"use client"

import { useState } from "react"
import { toast } from "sonner"

import { Button } from "@/components/ui/button"
import { Spinner } from "@/components/ui/spinner"
import { signIn } from "@/lib/auth-client"

export function GoogleButton({ next }: { next: string | null }) {
  const [isPending, setIsPending] = useState(false)

  async function handleClick() {
    setIsPending(true)
    // On success the browser leaves for Google, so the button stays busy.
    const { error } = await signIn.social({
      provider: "google",
      callbackURL: next ?? "/",
      errorCallbackURL: "/login",
    })
    if (error) {
      setIsPending(false)
      toast.error("Google login did not start. Use your email and password.")
    }
  }

  return (
    <Button
      type="button"
      variant="outline"
      size="lg"
      className="w-full"
      disabled={isPending}
      onClick={handleClick}
    >
      {isPending ? (
        <Spinner />
      ) : (
        <svg viewBox="0 0 24 24" aria-hidden className="size-5">
          <path
            fill="#4285F4"
            d="M23.500 12.300c0-.9-.1-1.500-.2-2.200H12v4.100h6.600c-.1 1.100-.8 2.700-2.400 3.800v2.700h3.500c2.300-2.100 3.800-5.200 3.800-8.400Z"
          />
          <path
            fill="#34A853"
            d="M12 24c3.300 0 6-1.100 8-2.900l-3.900-3c-1 .7-2.400 1.200-4.100 1.200-3.200 0-5.900-2.100-6.900-5H1.100v3.100C3.100 21.300 7.200 24 12 24Z"
          />
          <path
            fill="#FBBC05"
            d="M5.100 14.300a7.200 7.200 0 0 1 0-4.600V6.600h-4a12 12 0 0 0 0 10.800l4-3.100Z"
          />
          <path
            fill="#EA4335"
            d="M12 4.700c2.300 0 3.800 1 4.700 1.800l3.400-3.300C18 1.200 15.300 0 12 0 7.200 0 3.100 2.700 1.100 6.600l4 3.100c1-2.900 3.700-5 6.900-5Z"
          />
        </svg>
      )}
      Continue with Google
    </Button>
  )
}
