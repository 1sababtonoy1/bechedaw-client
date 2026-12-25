import "server-only"

import { cache } from "react"
import { headers } from "next/headers"
import { redirect } from "next/navigation"
import { getSessionCookie } from "better-auth/cookies"

import { auth } from "@/lib/auth"
import { connectToDatabase } from "@/lib/db"
import { canOpen, isApprovedSeller, type Area } from "@/lib/roles"

// Reads the session from the database, once per request.
export const getSession = cache(async () => {
  const requestHeaders = await headers()
  // Visitors without a login cookie need no database.
  if (!getSessionCookie(requestHeaders)) return null
  await connectToDatabase()
  return auth.api.getSession({ headers: requestHeaders })
})

// Call this at the top of every dashboard page. Layouts do not run again on
// client navigation, so a check there would not be enough.
export async function requireArea(area: Area, path: string) {
  const session = await getSession()
  if (!session) redirect(`/login?next=${encodeURIComponent(path)}`)

  const { user } = session
  if (!canOpen(area, user)) {
    // An approved seller has the same pages in the seller dashboard. Links in
    // notifications may still point to the buyer's address.
    if (area === "user" && user.role === "seller") {
      redirect(
        path
          .replace("/dashboard/user", "/dashboard/seller")
          .replace("/orders", "/purchases")
          .replace("/become-seller", "")
      )
    }
    redirect("/unauthorized")
  }
  return user
}

// For every seller page except the status page itself.
export async function requireApprovedSeller(path: string) {
  const user = await requireArea("seller", path)
  if (!isApprovedSeller(user)) redirect("/dashboard/seller")
  return user
}

// Checkout and payment pages. Admin accounts cannot buy.
export async function requireBuyer(path: string) {
  const session = await getSession()
  if (!session) redirect(`/login?next=${encodeURIComponent(path)}`)
  if (session.user.role === "admin") redirect("/unauthorized")
  return session.user
}
