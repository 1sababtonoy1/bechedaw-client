import { requireArea } from "@/lib/session"

export default async function UserDashboardPage() {
  const user = await requireArea("user", "/dashboard/user")
  return (
    <h1 className="text-3xl font-extrabold font-stretch-115%">
      Hello, {user.name}
    </h1>
  )
}
