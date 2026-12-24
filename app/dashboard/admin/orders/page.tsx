import type { Metadata } from "next"
import { AdminOrdersTable } from "@/components/admin/admin-orders"
import { PageTitle } from "@/components/dashboard/page-title"
import { requireArea } from "@/lib/session"

export const metadata: Metadata = { title: "Orders" }

export default async function Page() {
  await requireArea("admin", "/dashboard/admin/orders")
  return (
    <>
      <PageTitle title="Orders" />
      <AdminOrdersTable />
    </>
  )
}
