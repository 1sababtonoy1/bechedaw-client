import type { Metadata } from "next"
import { PageTitle } from "@/components/dashboard/page-title"
import { ListingForm } from "@/components/seller/listing-form"
import { requireApprovedSeller } from "@/lib/session"

export const metadata: Metadata = { title: "Create listing" }

export default async function CreateListingPage() {
  await requireApprovedSeller("/dashboard/seller/listings/create")
  return (
    <>
      <PageTitle title="Create listing" />
      <ListingForm />
    </>
  )
}
