import type { Metadata } from "next"
import Link from "next/link"

import { PageTitle } from "@/components/dashboard/page-title"
import { ReviewList } from "@/components/reviews/review-list"
import { buttonVariants } from "@/components/ui/button"
import { requireApprovedSeller } from "@/lib/session"

export const metadata: Metadata = { title: "Reviews" }

export default async function SellerReviewsPage({
  searchParams,
}: PageProps<"/dashboard/seller/reviews">) {
  const user = await requireApprovedSeller("/dashboard/seller/reviews")
  const isWritten = (await searchParams).view === "written"
  const tab = (isCurrent: boolean) =>
    buttonVariants({ variant: isCurrent ? "secondary" : "ghost" })

  return (
    <>
      <PageTitle title="Reviews">
        <Link
          href="/dashboard/seller/reviews"
          aria-current={isWritten ? undefined : "page"}
          className={tab(!isWritten)}
        >
          About you
        </Link>
        <Link
          href="/dashboard/seller/reviews?view=written"
          aria-current={isWritten ? "page" : undefined}
          className={tab(isWritten)}
        >
          Written by you
        </Link>
      </PageTitle>
      <ReviewList
        key={isWritten ? "written" : "received"}
        sellerId={isWritten ? undefined : user.id}
      />
    </>
  )
}
