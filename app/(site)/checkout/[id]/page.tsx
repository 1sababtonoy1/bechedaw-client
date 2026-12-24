import type { Metadata } from "next"

import { Checkout } from "@/components/checkout/checkout-form"
import { PageContainer, PageHeader } from "@/components/shared/page-header"
import { requireBuyer } from "@/lib/session"

export const metadata: Metadata = {
  title: "Checkout",
  robots: { index: false },
}

export default async function CheckoutPage({
  params,
}: PageProps<"/checkout/[id]">) {
  const { id } = await params
  await requireBuyer(`/checkout/${id}`)
  return (
    <PageContainer>
      <PageHeader title="Checkout" />
      <Checkout listingId={id} />
    </PageContainer>
  )
}
