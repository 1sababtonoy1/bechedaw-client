import { PageTitle } from "@/components/dashboard/page-title"
import { EditListing } from "@/components/seller/listing-form"
import { requireApprovedSeller } from "@/lib/session"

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
