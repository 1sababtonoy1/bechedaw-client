import type { Metadata } from "next"
import { AdminListingsTable } from "@/components/admin/listings-table"
import { PageTitle } from "@/components/dashboard/page-title"
import { requireArea } from "@/lib/session"

export const metadata: Metadata = { title: "Listings" }

export default async function Page() {
  await requireArea("admin", "/dashboard/admin/listings")
  return (
    <>
      <PageTitle title="Listings" />
      <AdminListingsTable />
    </>
  )
}
