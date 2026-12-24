import type { Metadata } from "next"
import { BuyerOverview } from "@/components/account/buyer-overview"
import { PageTitle } from "@/components/dashboard/page-title"
import { requireArea } from "@/lib/session"

export const metadata: Metadata = { title: "Overview" }

export default async function UserDashboardPage() {
  const user = await requireArea("user", "/dashboard/user")
  return (
    <>
      <PageTitle title={`Hello, ${user.name}`} />
      <BuyerOverview />
    </>
  )
}
