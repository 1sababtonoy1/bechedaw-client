import type { Metadata } from "next"
import { PageTitle } from "@/components/dashboard/page-title"
import { EditListing } from "@/components/seller/listing-form"
import { requireApprovedSeller } from "@/lib/session"

export const metadata: Metadata = { title: "Edit listing" }

export default async function EditListingPage({
  params,
}: PageProps<"/dashboard/seller/listings/[id]/edit">) {
  const { id } = await params
  await requireApprovedSeller(`/dashboard/seller/listings/${id}/edit`)
  return (
    <>
      <PageTitle title="Edit listing" />
      <EditListing id={id} />
    </>
  )
}
