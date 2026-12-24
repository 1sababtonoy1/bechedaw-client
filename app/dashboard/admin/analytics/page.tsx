import type { Metadata } from "next"
import { AdminInsights } from "@/components/admin/admin-insights"
import { PageTitle } from "@/components/dashboard/page-title"
import { requireArea } from "@/lib/session"

export const metadata: Metadata = { title: "Analytics" }

export default async function Page() {
  await requireArea("admin", "/dashboard/admin/analytics")
  return (
    <>
      <PageTitle title="Analytics" />
      <AdminInsights />
    </>
  )
}
