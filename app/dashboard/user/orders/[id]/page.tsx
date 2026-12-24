import type { Metadata } from "next"
import { OrderDetails } from "@/components/orders/order-details"
import { requireArea } from "@/lib/session"

export const metadata: Metadata = { title: "Order" }

export default async function MyOrderPage({
  params,
}: PageProps<"/dashboard/user/orders/[id]">) {
  const { id } = await params
  await requireArea("user", `/dashboard/user/orders/${id}`)
  return <OrderDetails id={id} mode="buyer" backHref="/dashboard/user/orders" />
}
