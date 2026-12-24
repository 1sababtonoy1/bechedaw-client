import type { Metadata } from "next"

import { PaymentPage } from "@/components/checkout/payment-page"

export const metadata: Metadata = {
  title: "Payment",
  robots: { index: false },
}

export default function Page({
  searchParams,
}: PageProps<"/payment/cancelled">) {
  return <PaymentPage path="/payment/cancelled" searchParams={searchParams} />
}
