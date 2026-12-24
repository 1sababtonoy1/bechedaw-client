import {
  BadgeCheckIcon,
  LockKeyholeIcon,
  MessageCircleQuestionIcon,
  SearchCheckIcon,
  StarIcon,
} from "lucide-react"

const benefits = [
  {
    icon: BadgeCheckIcon,
    title: "Verified sellers",
    text: "Every seller sends an identity or business document, and an admin approves the account.",
  },
  {
    icon: SearchCheckIcon,
    title: "Moderated listings",
    text: "A listing goes public only after an admin has looked at its photos, price and description.",
  },
  {
    icon: LockKeyholeIcon,
    title: "Secure payments",
    text: "You pay by card on Stripe. We confirm the payment before the seller ships.",
  },
  {
    icon: StarIcon,
    title: "Community reviews",
    text: "Only people who received their order can review, so every rating comes from a real purchase.",
  },
  {
    icon: MessageCircleQuestionIcon,
    title: "AI shopping assistant",
    text: "Say what you need and your budget. Bechedaw Assistant looks through what is really on sale.",
  },
]

export function WhyChoose() {
  return (
    <section className="mx-auto grid w-full max-w-7xl gap-10 px-4 py-14 sm:px-6 sm:py-20 lg:grid-cols-[1fr_1.5fr] lg:gap-20">
      <div className="space-y-4 lg:sticky lg:top-36 lg:self-start">
        <h2 className="text-3xl leading-tight font-extrabold font-stretch-115% sm:text-4xl">
          Why choose Bechedaw.com?
        </h2>
        <p className="max-w-md text-lg text-muted-foreground">
          Buying second-hand in a chat group means trusting a stranger with your
          money. Here, each step is checked.
        </p>
      </div>
      <ul className="divide-y border-y">
        {benefits.map(({ icon: Icon, title, text }) => (
          <li key={title} className="flex gap-5 py-6">
            <Icon
              aria-hidden
              className="size-8 shrink-0 text-primary"
              strokeWidth={1.75}
            />
            <div>
              <h3 className="text-xl font-bold">{title}</h3>
              <p className="mt-1 text-muted-foreground">{text}</p>
            </div>
          </li>
        ))}
      </ul>
    </section>
  )
}
