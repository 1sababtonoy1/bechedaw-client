import { PageTitle } from "@/components/dashboard/page-title"
import { OrdersTable } from "@/components/orders/orders-table"
import { requireArea } from "@/lib/session"

export default async function MyOrdersPage() {
  await requireArea("user", "/dashboard/user/orders")
  return (
    <>
      <PageTitle title="My orders" />
      <OrdersTable mode="purchases" basePath="/dashboard/user/orders" />
    </>
  )
}
