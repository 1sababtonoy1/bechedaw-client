import type { Metadata } from "next"
import { PaymentsTable } from "@/components/orders/payments-table"
import { PageTitle } from "@/components/dashboard/page-title"
import { requireArea } from "@/lib/session"

export const metadata: Metadata = { title: "Transactions" }

export default async function Page() {
  await requireArea("admin", "/dashboard/admin/transactions")
  return (
    <>
      <PageTitle title="Transactions" />
      <PaymentsTable mode="admin" />
    </>
  )
}
