"use client"

import { useQuery } from "@tanstack/react-query"

import { api } from "@/lib/api"
import { useSession } from "@/lib/auth-client"
import { isApprovedSeller } from "@/lib/roles"
import type { Account } from "@/lib/types"

export const accountKey = ["account"]

// The full profile from the API. It stays idle for visitors.
export function useAccount() {
  const { data: session } = useSession()
  return useQuery({
    queryKey: accountKey,
    queryFn: async () => (await api<Account>("/users/me")).data,
    enabled: Boolean(session),
  })
}

// "Start selling" leads to whatever is the next step for this person.
export function useSellingPath() {
  const { data: session } = useSession()
  if (!session) return "/register?type=sell"
  const { user } = session
  if (user.role === "admin") return "/dashboard/admin"
  if (user.role !== "seller") return "/become-seller"
  return isApprovedSeller(user)
    ? "/dashboard/seller/listings/create"
    : "/dashboard/seller"
}
