import type { Metadata } from "next"

import { BecomeSeller } from "@/components/seller/become-seller"
import { PageContainer, PageHeader } from "@/components/shared/page-header"

export const metadata: Metadata = {
  title: "Become a seller",
  description: "Apply once and sell your pre-owned goods on Bechedaw.",
}

const steps = [
  {
    title: "Apply",
    text: "Give your business name, say what you will sell, and add your NID or a business document.",
  },
  {
    title: "Get approved",
    text: "An admin reads your application. You get a notification either way, with the reason if it is not approved.",
  },
  {
    title: "List your items",
    text: "Add photos, a price and an honest description. After a short review, your listing is public.",
  },
]

export default function BecomeSellerPage() {
  return (
    <PageContainer>
      <PageHeader
        title="Become a seller"
        description="Listing is free. You only need to be approved once."
      />
      <div className="grid gap-12 lg:grid-cols-[1.4fr_1fr] lg:gap-20">
        <BecomeSeller />
        <aside className="self-start rounded-xl bg-muted p-6">
          <h2 className="mb-5 text-xl font-bold">How it goes</h2>
          <ol className="space-y-5">
            {steps.map(({ title, text }, index) => (
              <li key={title} className="flex gap-4">
                <span className="h-fit shrink-0 bg-tag tag-shape py-1 font-extrabold text-tag-foreground">
                  {index + 1}
                </span>
                <div>
                  <h3 className="font-bold">{title}</h3>
                  <p className="text-muted-foreground">{text}</p>
                </div>
              </li>
            ))}
          </ol>
        </aside>
      </div>
    </PageContainer>
  )
}
