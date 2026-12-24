import type { Metadata } from "next"
import { cache, Suspense } from "react"
import { notFound } from "next/navigation"

import { ListingBrowser } from "@/components/listings/listing-browser"
import { ListingGridSkeleton } from "@/components/listings/listing-card"
import { PageContainer, PageHeader } from "@/components/shared/page-header"
import { fetchPublic } from "@/lib/public-api"
import type { Category } from "@/lib/types"

const getCategory = cache((id: string) =>
  fetchPublic<Category>(`/categories/${encodeURIComponent(id)}`)
)

export async function generateMetadata({
  params,
}: PageProps<"/categories/[id]">): Promise<Metadata> {
  const result = await getCategory((await params).id)
  return result.status === "found"
    ? { title: result.data.name, description: result.data.description }
    : { title: "Category" }
}

export default async function CategoryPage({
  params,
}: PageProps<"/categories/[id]">) {
  const { id } = await params
  const result = await getCategory(id)
  if (result.status === "missing") notFound()

  return (
    <PageContainer>
      <PageHeader
        title={result.status === "found" ? result.data.name : "Category"}
        description={
          result.status === "found" ? result.data.description : undefined
        }
      />
      <Suspense fallback={<ListingGridSkeleton count={6} />}>
        <ListingBrowser categoryId={id} />
      </Suspense>
    </PageContainer>
  )
}
