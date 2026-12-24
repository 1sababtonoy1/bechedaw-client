"use client"

import { useRouter } from "next/navigation"
import { useMutation, useQueryClient } from "@tanstack/react-query"
import { toast } from "sonner"

import { accountKey, useAccount } from "@/hooks/use-account"
import { api, errorMessage } from "@/lib/api"
import { authClient, useSession } from "@/lib/auth-client"
import type { Account } from "@/lib/types"

export function useWishlist(listingId: string) {
  const router = useRouter()
  const queryClient = useQueryClient()
  const { data: session } = useSession()
  const { data: account } = useAccount()
  const isSaved = account?.wishlist.includes(listingId) ?? false

  const { mutate } = useMutation({
    mutationFn: (save: boolean) =>
      api(`/wishlist/${listingId}`, { method: save ? "PUT" : "DELETE" }),
    // The heart changes at once and goes back if the server refuses.
    onMutate: async (save) => {
      await queryClient.cancelQueries({ queryKey: accountKey })
      const previous = queryClient.getQueryData<Account>(accountKey)
      queryClient.setQueryData<Account>(
        accountKey,
        (current) =>
          current && {
            ...current,
            wishlist: save
              ? [...current.wishlist, listingId]
              : current.wishlist.filter((id) => id !== listingId),
          }
      )
      return { previous }
    },
    onError: (error, _save, context) => {
      queryClient.setQueryData(accountKey, context?.previous)
      toast.error(errorMessage(error))
    },
    onSuccess: ({ message }) => toast.success(message),
    onSettled: () =>
      Promise.all([
        queryClient.invalidateQueries({ queryKey: accountKey }),
        queryClient.invalidateQueries({ queryKey: ["wishlist"] }),
      ]),
  })

  async function toggle() {
    // Right after a page load the session may still be on its way. Ask before
    // treating someone as a visitor.
    const isLoggedIn = session ?? (await authClient.getSession()).data
    if (!isLoggedIn) {
      toast.info("Log in to save items")
      router.push(
        `/login?next=${encodeURIComponent(window.location.pathname + window.location.search)}`
      )
      return
    }
    mutate(!isSaved)
  }

  return {
    isSaved,
    toggle,
    // Admin accounts do not shop.
    canSave: session?.user.role !== "admin",
  }
}
