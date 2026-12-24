import { OrderDetails } from "@/components/orders/order-details"
import { requireApprovedSeller } from "@/lib/session"

export default async function Page({
  params,
}: PageProps<"/dashboard/seller/purchases/[id]">) {
  const { id } = await params
  await requireApprovedSeller(`/dashboard/seller/purchases/${id}`)
  return (
    <OrderDetails id={id} mode="buyer" backHref="/dashboard/seller/purchases" />
  )
}
