import type { Metadata } from "next"
import Link from "next/link"

import { PageTitle } from "@/components/dashboard/page-title"
import { PaymentsTable } from "@/components/orders/payments-table"
import { buttonVariants } from "@/components/ui/button"
import { requireApprovedSeller } from "@/lib/session"

export const metadata: Metadata = { title: "Payments" }

export default async function SellerPaymentsPage({
  searchParams,
}: PageProps<"/dashboard/seller/payments">) {
  await requireApprovedSeller("/dashboard/seller/payments")
  const isBuying = (await searchParams).view === "purchases"
  const tab = (isCurrent: boolean) =>
    buttonVariants({ variant: isCurrent ? "secondary" : "ghost" })

  return (
    <>
      <PageTitle title="Payments">
        <Link
          href="/dashboard/seller/payments"
          aria-current={isBuying ? undefined : "page"}
          className={tab(!isBuying)}
        >
          From sales
        </Link>
        <Link
          href="/dashboard/seller/payments?view=purchases"
          aria-current={isBuying ? "page" : undefined}
          className={tab(isBuying)}
        >
          For purchases
        </Link>
      </PageTitle>
      {isBuying ? (
        <PaymentsTable
          key="purchases"
          mode="buyer"
          ordersPath="/dashboard/seller/purchases"
        />
      ) : (
        <PaymentsTable key="sales" mode="seller" />
      )}
    </>
  )
}
