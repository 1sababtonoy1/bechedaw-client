import type { Metadata } from "next"
import Link from "next/link"

import { AccountsTable } from "@/components/admin/accounts-table"
import { Applications } from "@/components/admin/applications"
import { PageTitle } from "@/components/dashboard/page-title"
import { buttonVariants } from "@/components/ui/button"
import { requireArea } from "@/lib/session"

export const metadata: Metadata = { title: "Sellers" }

export default async function Page({
  searchParams,
}: PageProps<"/dashboard/admin/sellers">) {
  await requireArea("admin", "/dashboard/admin/sellers")
  const isApplications = (await searchParams).view === "applications"
  const tab = (isCurrent: boolean) =>
    buttonVariants({ variant: isCurrent ? "secondary" : "ghost" })

  return (
    <>
      <PageTitle title="Sellers">
        <Link
          href="/dashboard/admin/sellers"
          aria-current={isApplications ? undefined : "page"}
          className={tab(!isApplications)}
        >
          Accounts
        </Link>
        <Link
          href="/dashboard/admin/sellers?view=applications"
          aria-current={isApplications ? "page" : undefined}
          className={tab(isApplications)}
        >
          Applications
        </Link>
      </PageTitle>
      {isApplications ? <Applications /> : <AccountsTable kind="sellers" />}
    </>
  )
}
