import type { Metadata } from "next"

import { PageContainer, PageHeader } from "@/components/shared/page-header"

export const metadata: Metadata = { title: "Terms" }

const terms = [
  {
    title: "Accounts",
    text: "Give your real name and an email address you can read. Keep your password to yourself. We can ban accounts that deceive others or break these terms.",
  },
  {
    title: "Selling",
    text: "Sellers must be approved by an admin. List only items you own and may legally sell. Use your own photos, and describe faults. Every listing is reviewed before it is public, and again after its content changes.",
  },
  {
    title: "Buying and paying",
    text: "The price on the listing is the price you pay. An item is held for about 30 minutes while you pay. The order is confirmed once the payment has been verified.",
  },
  {
    title: "Delivery",
    text: "The seller ships the item to the address you gave. Mark the order as delivered when you receive it.",
  },
  {
    title: "Refunds",
    text: "You can cancel an order before you pay for it. After payment, you can request a refund until 7 days after delivery. An admin decides, and approved refunds go back to the card you used.",
  },
  {
    title: "Reviews",
    text: "Only buyers with a delivered order can review, once per order. We remove abusive or false reviews.",
  },
  {
    title: "Your data",
    text: "Sellers see your name, contact details and delivery address for orders you place with them. Identity documents are visible to admins only. Card details go to Stripe and never reach us.",
  },
]

export default function TermsPage() {
  return (
    <PageContainer>
      <PageHeader
        title="Terms"
        description="The rules that keep trading on Bechedaw fair, in plain language."
      />
      <div className="max-w-3xl space-y-8">
        {terms.map(({ title, text }) => (
          <section key={title} className="space-y-2">
            <h2 className="text-2xl font-extrabold">{title}</h2>
            <p className="text-lg leading-relaxed text-muted-foreground">
              {text}
            </p>
          </section>
        ))}
      </div>
    </PageContainer>
  )
}
