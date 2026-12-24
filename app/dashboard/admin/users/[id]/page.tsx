import type { Metadata } from "next"
import { AccountDetails } from "@/components/admin/account-details"
import { requireArea } from "@/lib/session"

export const metadata: Metadata = { title: "User" }

export default async function Page({
  params,
  searchParams,
}: PageProps<"/dashboard/admin/users/[id]">) {
  const { id } = await params
  await requireArea("admin", `/dashboard/admin/users/${id}`)
  const { view } = await searchParams
  return (
    <AccountDetails
      id={id}
      view={typeof view === "string" ? view : undefined}
    />
  )
}
