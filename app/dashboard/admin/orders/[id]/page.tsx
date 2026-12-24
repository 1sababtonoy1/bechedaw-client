import { OrderDetails } from "@/components/orders/order-details"
import { requireArea } from "@/lib/session"

export default async function Page({
  params,
}: PageProps<"/dashboard/admin/orders/[id]">) {
  const { id } = await params
  await requireArea("admin", `/dashboard/admin/orders/${id}`)
  return (
    <OrderDetails id={id} mode="admin" backHref="/dashboard/admin/orders" />
  )
}
