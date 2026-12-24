import type { Metadata } from "next"
import { PageTitle } from "@/components/dashboard/page-title"
import { OrdersTable } from "@/components/orders/orders-table"
import { requireApprovedSeller } from "@/lib/session"

export const metadata: Metadata = { title: "My purchases" }

export default async function Page() {
  await requireApprovedSeller("/dashboard/seller/purchases")
  return (
    <>
      <PageTitle title="My purchases" />
      <OrdersTable mode="purchases" basePath="/dashboard/seller/purchases" />
    </>
  )
}
