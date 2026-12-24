"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { useQueryClient } from "@tanstack/react-query"
import { toast } from "sonner"

import { clearToken } from "@/lib/api"
import { signOut } from "@/lib/auth-client"

export function useSignOut() {
  const router = useRouter()
  const queryClient = useQueryClient()
  const [isSigningOut, setIsSigningOut] = useState(false)

  async function handleSignOut() {
    setIsSigningOut(true)
    const { error } = await signOut()
    setIsSigningOut(false)
    if (error) {
      toast.error(
        "You are still logged in. Check your connection and try again."
      )
      return
    }
    // Nothing of this account may stay behind for the next person.
    clearToken()
    queryClient.clear()
    toast.success("Logged out")
    router.push("/")
    router.refresh()
  }

  return { signOut: handleSignOut, isSigningOut }
}
