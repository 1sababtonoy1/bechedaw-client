import type { Metadata } from "next"
import { OrderDetails } from "@/components/orders/order-details"
import { requireApprovedSeller } from "@/lib/session"

export const metadata: Metadata = { title: "Order" }

export default async function Page({
  params,
}: PageProps<"/dashboard/seller/sales/[id]">) {
  const { id } = await params
  await requireApprovedSeller(`/dashboard/seller/sales/${id}`)
  return (
    <OrderDetails id={id} mode="seller" backHref="/dashboard/seller/sales" />
  )
}
