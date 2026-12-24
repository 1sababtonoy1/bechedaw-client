import { redirect } from "next/navigation"

import { dashboardPath } from "@/lib/roles"
import { getSession } from "@/lib/session"

export default async function DashboardPage() {
  const session = await getSession()
  redirect(session ? dashboardPath(session.user) : "/login")
}
