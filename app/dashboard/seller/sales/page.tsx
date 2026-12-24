import type { Metadata } from "next"
import { PageTitle } from "@/components/dashboard/page-title"
import { OrdersTable } from "@/components/orders/orders-table"
import { requireApprovedSeller } from "@/lib/session"

export const metadata: Metadata = { title: "My sales" }

export default async function Page() {
  await requireApprovedSeller("/dashboard/seller/sales")
  return (
    <>
      <PageTitle title="My sales" />
      <OrdersTable mode="sales" basePath="/dashboard/seller/sales" />
    </>
  )
}
