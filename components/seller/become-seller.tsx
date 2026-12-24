"use client"

import Link from "next/link"

import { SellerStatus } from "@/components/seller/seller-status"
import { buttonVariants } from "@/components/ui/button"
import { Skeleton } from "@/components/ui/skeleton"
import { useSession } from "@/lib/auth-client"
import { isApprovedSeller } from "@/lib/roles"

export function BecomeSeller() {
  const { data: session, isPending } = useSession()
  if (isPending) return <Skeleton className="h-64 max-w-xl rounded-xl" />

  if (!session) {
    return (
      <div className="space-y-4">
        <h2 className="text-3xl font-extrabold font-stretch-115%">
          Start with an account
        </h2>
        <p className="max-w-prose text-lg text-muted-foreground">
          New here? Register as a seller and send your application in one step.
          If you already buy on Bechedaw, log in and apply from this page.
        </p>
        <div className="flex flex-wrap gap-3">
          <Link
            href="/register?type=sell"
            className={buttonVariants({ size: "lg" })}
          >
            Register as a seller
          </Link>
          <Link
            href="/login?next=/become-seller"
            className={buttonVariants({ size: "lg", variant: "outline" })}
          >
            Log in
          </Link>
        </div>
      </div>
    )
  }

  if (session.user.role === "admin" || isApprovedSeller(session.user)) {
    const isAdmin = session.user.role === "admin"
    return (
      <div className="space-y-4">
        <h2 className="text-3xl font-extrabold font-stretch-115%">
          {isAdmin ? "Admin accounts do not sell" : "You are already a seller"}
        </h2>
        <p className="max-w-prose text-lg text-muted-foreground">
          {isAdmin
            ? "Use a separate account if you want to list items."
            : "Your account is approved. Create a listing whenever you like."}
        </p>
        <Link href="/dashboard" className={buttonVariants({ size: "lg" })}>
          Open my dashboard
        </Link>
      </div>
    )
  }
  return <SellerStatus />
}
