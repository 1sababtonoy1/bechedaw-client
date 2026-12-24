import { SellerStatus } from "@/components/seller/seller-status"
import { PageHeader } from "@/components/shared/page-header"
import { isApprovedSeller } from "@/lib/roles"
import { requireArea } from "@/lib/session"

export default async function SellerDashboardPage() {
  const user = await requireArea("seller", "/dashboard/seller")
  if (!isApprovedSeller(user)) {
    return (
      <>
        <PageHeader title="Seller account" />
        <SellerStatus />
      </>
    )
  }
  return (
    <h1 className="text-3xl font-extrabold font-stretch-115%">
      Seller dashboard
    </h1>
  )
}
