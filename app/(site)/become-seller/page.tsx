import type { Metadata } from "next"

import { BecomeSeller } from "@/components/seller/become-seller"
import { SellingSteps } from "@/components/seller/selling-steps"
import { PageContainer, PageHeader } from "@/components/shared/page-header"

export const metadata: Metadata = {
  title: "Become a seller",
  description: "Apply once and sell your pre-owned goods on Bechedaw.",
}

export default function BecomeSellerPage() {
  return (
    <PageContainer>
      <PageHeader
        title="Become a seller"
        description="Listing is free. You only need to be approved once."
      />
      <div className="grid gap-12 lg:grid-cols-[1.4fr_1fr] lg:gap-20">
        <BecomeSeller />
        <SellingSteps />
      </div>
    </PageContainer>
  )
}
