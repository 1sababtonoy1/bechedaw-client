import type { Metadata } from "next"
import { cache } from "react"
import { notFound } from "next/navigation"

import { ListingDetails } from "@/components/listings/listing-details"
import { PageContainer } from "@/components/shared/page-header"
import { formatPrice } from "@/lib/format"
import { fetchPublic } from "@/lib/public-api"
import type { ListingDetails as Listing } from "@/lib/types"

const getListing = cache((id: string) =>
  fetchPublic<Listing>(`/listings/${encodeURIComponent(id)}`)
)

export async function generateMetadata({
  params,
}: PageProps<"/listings/[id]">): Promise<Metadata> {
  const result = await getListing((await params).id)
  if (result.status !== "found") return { title: "Listing" }
  const { title, price, location, description, images } = result.data
  return {
    title,
    description: `${formatPrice(price)} in ${location}. ${description.slice(0, 120)}`,
    openGraph: { title, images: images.slice(0, 1) },
  }
}

export default async function ListingPage({
  params,
}: PageProps<"/listings/[id]">) {
  const { id } = await params
  if ((await getListing(id)).status === "missing") notFound()
  return (
    <PageContainer>
      <ListingDetails id={id} />
    </PageContainer>
  )
}
