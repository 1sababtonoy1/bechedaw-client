import { PageTitle } from "@/components/dashboard/page-title"
import { SellerStatus } from "@/components/seller/seller-status"
import { requireArea } from "@/lib/session"

// Approved sellers never get here: requireArea sends them to their dashboard.
export default async function BecomeSellerPage() {
  await requireArea("user", "/dashboard/user/become-seller")
  return (
    <>
      <PageTitle title="Become a seller" />
      <SellerStatus />
    </>
  )
}
