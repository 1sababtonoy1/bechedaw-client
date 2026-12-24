import type { Metadata } from "next"
import { AdminOverview } from "@/components/admin/admin-overview"
import { PageTitle } from "@/components/dashboard/page-title"
import { requireArea } from "@/lib/session"

export const metadata: Metadata = { title: "Overview" }

export default async function Page() {
  await requireArea("admin", "/dashboard/admin")
  return (
    <>
      <PageTitle title="Overview" />
      <AdminOverview />
    </>
  )
}
