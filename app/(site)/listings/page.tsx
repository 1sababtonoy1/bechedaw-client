import type { Metadata } from "next"
import { Suspense } from "react"

import { ListingBrowser } from "@/components/listings/listing-browser"
import { ListingGridSkeleton } from "@/components/listings/listing-card"
import { PageContainer, PageHeader } from "@/components/shared/page-header"

export const metadata: Metadata = {
  title: "Browse listings",
  description:
    "Search pre-owned goods by price, condition, category and place.",
}

export default function ListingsPage() {
  return (
    <PageContainer>
      <PageHeader
        title="Browse listings"
        description="Every item here has been reviewed and is on sale now."
      />
      <Suspense fallback={<ListingGridSkeleton count={6} />}>
        <ListingBrowser />
      </Suspense>
    </PageContainer>
  )
}
