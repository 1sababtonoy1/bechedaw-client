import type { Metadata } from "next"
import { PageTitle } from "@/components/dashboard/page-title"
import { SellerStatusPage } from "@/components/seller/seller-status"
import { requireArea } from "@/lib/session"

export const metadata: Metadata = { title: "Become a seller" }

// Approved sellers never get here: requireArea sends them to their dashboard.
export default async function BecomeSellerPage() {
  await requireArea("user", "/dashboard/user/become-seller")
  return (
    <>
      <PageTitle title="Become a seller" />
      <SellerStatusPage />
    </>
  )
}
