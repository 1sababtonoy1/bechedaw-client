import type { Metadata } from "next"
import { AccountsTable } from "@/components/admin/accounts-table"
import { PageTitle } from "@/components/dashboard/page-title"
import { requireArea } from "@/lib/session"

export const metadata: Metadata = { title: "Users" }

export default async function Page() {
  await requireArea("admin", "/dashboard/admin/users")
  return (
    <>
      <PageTitle title="Users" />
      <AccountsTable kind="users" />
    </>
  )
}
