import type { Metadata } from "next"

import { ContactForm } from "@/components/shared/contact-form"
import { PageContainer, PageHeader } from "@/components/shared/page-header"
import { contactEmail, contactPlace } from "@/lib/site"

export const metadata: Metadata = { title: "Contact" }

const answers = [
  {
    question: "My item has not arrived",
    answer:
      "Open the order in your dashboard. If it has not been shipped, you can request a refund there.",
  },
  {
    question: "I was charged, but the order is not confirmed",
    answer:
      "Open your orders once. We check the payment again each time. If nothing changes, send us the order ID.",
  },
  {
    question: "My seller application is still pending",
    answer:
      "An admin reads each application. You get a notification as soon as it is decided.",
  },
]

export default function ContactPage() {
  return (
    <PageContainer>
      <PageHeader
        title="Contact us"
        description="Questions about an order, a seller or your account? Write to us."
      />
      <div className="grid gap-12 lg:grid-cols-[1.3fr_1fr] lg:gap-20">
        <ContactForm />
        <div className="space-y-8">
          <section>
            <h2 className="mb-3 text-2xl font-extrabold">Quick answers</h2>
            <dl className="divide-y border-y">
              {answers.map(({ question, answer }) => (
                <div key={question} className="space-y-1 py-4">
                  <dt className="font-bold">{question}</dt>
                  <dd className="text-muted-foreground">{answer}</dd>
                </div>
              ))}
            </dl>
          </section>
          <address className="space-y-1 not-italic">
            <p>
              <a
                href={`mailto:${contactEmail}`}
                className="font-semibold text-primary underline-offset-4 hover:underline"
              >
                {contactEmail}
              </a>
            </p>
            <p className="text-muted-foreground">{contactPlace}</p>
          </address>
        </div>
      </div>
    </PageContainer>
  )
}
