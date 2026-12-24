import type { Metadata } from "next"
import { PageTitle } from "@/components/dashboard/page-title"
import { PaymentsTable } from "@/components/orders/payments-table"
import { requireArea } from "@/lib/session"

export const metadata: Metadata = { title: "Payments" }

export default async function MyPaymentsPage() {
  await requireArea("user", "/dashboard/user/payments")
  return (
    <>
      <PageTitle title="Payments" />
      <PaymentsTable mode="buyer" ordersPath="/dashboard/user/orders" />
    </>
  )
}
