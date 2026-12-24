import {
  PackageCheckIcon,
  ShieldCheckIcon,
  TagsIcon,
  UserPlusIcon,
} from "lucide-react"

import { Section } from "@/components/shared/section"

const steps = [
  {
    icon: UserPlusIcon,
    title: "Create your account",
    text: "Join as a buyer or a seller. Buyers can start right away.",
  },
  {
    icon: TagsIcon,
    title: "List or browse",
    text: "Put your product up for sale, or search what others are selling.",
  },
  {
    icon: ShieldCheckIcon,
    title: "Pay securely",
    text: "Card payments go through Stripe and are checked before an order is confirmed.",
  },
  {
    icon: PackageCheckIcon,
    title: "Receive and review",
    text: "Get your product, mark it as delivered and rate the seller.",
  },
]

export function HowItWorks() {
  return (
    <div className="bg-muted">
      <Section title="How Bechedaw.com works">
        <ol className="grid gap-x-8 gap-y-10 sm:grid-cols-2 lg:grid-cols-4">
          {steps.map(({ icon: Icon, title, text }, index) => (
            <li key={title}>
              <div className="mb-4 flex items-center gap-3 border-t-2 border-foreground">
                <span className="-rotate-90 bg-tag tag-shape py-2 text-xl font-extrabold text-tag-foreground">
                  <span className="inline-block rotate-90">{index + 1}</span>
                </span>
                <Icon aria-hidden className="mt-3 size-7" strokeWidth={1.75} />
              </div>
              <h3 className="text-xl font-bold">{title}</h3>
              <p className="mt-1 text-muted-foreground">{text}</p>
            </li>
          ))}
        </ol>
      </Section>
    </div>
  )
}
