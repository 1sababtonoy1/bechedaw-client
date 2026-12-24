import Link from "next/link"

import { PageTitle } from "@/components/dashboard/page-title"
import { OwnListings } from "@/components/seller/own-listings"
import { buttonVariants } from "@/components/ui/button"
import { requireApprovedSeller } from "@/lib/session"

export default async function MyListingsPage() {
  await requireApprovedSeller("/dashboard/seller/listings")
  return (
    <>
      <PageTitle title="My listings">
        <Link
          href="/dashboard/seller/listings/create"
          className={buttonVariants()}
        >
          Create listing
        </Link>
      </PageTitle>
      <OwnListings />
    </>
  )
}
