import type { Metadata } from "next"

import { PaymentPage } from "@/components/checkout/payment-page"

export const metadata: Metadata = {
  title: "Payment",
  robots: { index: false },
}

export default function Page({ searchParams }: PageProps<"/payment/success">) {
  return <PaymentPage path="/payment/success" searchParams={searchParams} />
}
