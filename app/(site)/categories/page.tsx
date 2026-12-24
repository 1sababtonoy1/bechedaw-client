import type { Metadata } from "next"

import { CategoryGrid } from "@/components/listings/category-grid"
import { PageContainer, PageHeader } from "@/components/shared/page-header"

export const metadata: Metadata = { title: "Categories" }

export default function CategoriesPage() {
  return (
    <PageContainer>
      <PageHeader
        title="Categories"
        description="Choose a shelf and see what is on it today."
      />
      <CategoryGrid
        withDescription
        className="min-[480px]:grid-cols-2 lg:grid-cols-3"
      />
    </PageContainer>
  )
}
