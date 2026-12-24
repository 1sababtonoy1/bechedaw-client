import type { Metadata } from "next"
import { AdminReviews } from "@/components/admin/admin-reviews"
import { PageTitle } from "@/components/dashboard/page-title"
import { requireArea } from "@/lib/session"

export const metadata: Metadata = { title: "Reviews" }

export default async function Page() {
  await requireArea("admin", "/dashboard/admin/reviews")
  return (
    <>
      <PageTitle title="Reviews" />
      <AdminReviews />
    </>
  )
}
