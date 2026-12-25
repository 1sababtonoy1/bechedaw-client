import type { Metadata } from "next"
import Link from "next/link"

import { PageTitle } from "@/components/dashboard/page-title"
import { SellerOverview } from "@/components/seller/seller-overview"
import { SellerStatusPage } from "@/components/seller/seller-status"
import { buttonVariants } from "@/components/ui/button"
import { isApprovedSeller } from "@/lib/roles"
import { requireArea } from "@/lib/session"

export const metadata: Metadata = { title: "Overview" }

export default async function SellerDashboardPage() {
  const user = await requireArea("seller", "/dashboard/seller")
  if (!isApprovedSeller(user)) {
    return (
      <>
        <PageTitle title="Seller account" />
        <SellerStatusPage />
      </>
    )
  }
  return (
    <>
      <PageTitle title={`Hello, ${user.name}`}>
        <Link
          href="/dashboard/seller/listings/create"
          className={buttonVariants()}
        >
          Create listing
        </Link>
      </PageTitle>
      <SellerOverview />
    </>
  )
}
