import Link from "next/link"

import { PaymentResult } from "@/components/checkout/payment-result"
import { MessagePage } from "@/components/shared/message-page"
import { PageContainer } from "@/components/shared/page-header"
import { buttonVariants } from "@/components/ui/button"
import { requireBuyer } from "@/lib/session"

// Stripe and the API send buyers to /payment/success, failed or cancelled.
// All three show the real state of the order.
export async function PaymentPage({
  path,
  searchParams,
}: {
  path: string
  searchParams: Promise<Record<string, string | string[] | undefined>>
}) {
  const { orderId } = await searchParams
  const isValid = typeof orderId === "string" && /^[a-f\d]{24}$/i.test(orderId)
  await requireBuyer(isValid ? `${path}?orderId=${orderId}` : path)

  if (!isValid) {
    return (
      <MessagePage
        tag="Not paid"
        title="The payment could not be confirmed"
        description="Look at your orders to see where it stands. If you were charged for an order that is not confirmed, contact us."
      >
        <Link href="/dashboard" className={buttonVariants({ size: "lg" })}>
          Open my dashboard
        </Link>
        <Link
          href="/contact"
          className={buttonVariants({ size: "lg", variant: "outline" })}
        >
          Contact us
        </Link>
      </MessagePage>
    )
  }
  return (
    <PageContainer>
      <PaymentResult orderId={orderId} />
    </PageContainer>
  )
}
