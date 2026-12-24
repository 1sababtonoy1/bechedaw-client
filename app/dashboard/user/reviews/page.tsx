import type { Metadata } from "next"
import { PageTitle } from "@/components/dashboard/page-title"
import { ReviewList } from "@/components/reviews/review-list"
import { requireArea } from "@/lib/session"

export const metadata: Metadata = { title: "My reviews" }

export default async function MyReviewsPage() {
  await requireArea("user", "/dashboard/user/reviews")
  return (
    <>
      <PageTitle
        title="My reviews"
        description="You can review an order once, after it is delivered."
      />
      <ReviewList />
    </>
  )
}
