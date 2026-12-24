import type { Metadata } from "next"
import { Wishlist } from "@/components/account/wishlist"
import { PageTitle } from "@/components/dashboard/page-title"
import { requireApprovedSeller } from "@/lib/session"

export const metadata: Metadata = { title: "Wishlist" }

export default async function WishlistPage() {
  await requireApprovedSeller("/dashboard/seller/wishlist")
  return (
    <>
      <PageTitle
        title="Wishlist"
        description="You get a notification when the price of a saved item drops."
      />
      <Wishlist />
    </>
  )
}
