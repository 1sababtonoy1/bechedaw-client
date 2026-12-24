import type { Metadata } from "next"
import { CategoriesTable } from "@/components/admin/categories-table"
import { PageTitle } from "@/components/dashboard/page-title"
import { requireArea } from "@/lib/session"

export const metadata: Metadata = { title: "Categories" }

export default async function Page() {
  await requireArea("admin", "/dashboard/admin/categories")
  return (
    <>
      <PageTitle title="Categories" />
      <CategoriesTable />
    </>
  )
}
