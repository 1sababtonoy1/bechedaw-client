import { requireArea } from "@/lib/session"

export default async function AdminDashboardPage() {
  await requireArea("admin", "/dashboard/admin")
  return (
    <h1 className="text-3xl font-extrabold font-stretch-115%">
      Admin dashboard
    </h1>
  )
}
