import type { Metadata } from "next"
import Image from "next/image"
import Link from "next/link"

import { SellBanner } from "@/components/home/sell-banner"
import { buttonVariants } from "@/components/ui/button"

export const metadata: Metadata = {
  title: "About us",
  description: "Why Bechedaw exists and how it keeps second-hand trade honest.",
}

const problems = [
  {
    before: "You cannot tell who is selling",
    after:
      "Sellers send an identity or business document. An admin approves each one before they can list anything.",
  },
  {
    before: "Finding one item means scrolling through hundreds of posts",
    after:
      "Search by price, condition, category and place, or ask Bechedaw Assistant in English or Bangla.",
  },
  {
    before: "Paying means cash or a risky transfer",
    after:
      "You pay by card. The payment is checked first, and refund requests are decided by an admin.",
  },
  {
    before: "Nobody notices a dishonest seller",
    after:
      "Buyers rate every delivered order. Admins can remove listings, suspend sellers and ban accounts.",
  },
]

export default function AboutPage() {
  return (
    <>
      <section className="mx-auto grid w-full max-w-7xl items-center gap-10 px-4 py-14 sm:px-6 lg:grid-cols-2 lg:gap-16 lg:py-20">
        <div className="space-y-5">
          <h1 className="text-4xl leading-tight font-extrabold font-stretch-115% sm:text-5xl">
            Good things should not end their life in a cupboard
          </h1>
          <p className="text-lg text-muted-foreground">
            <span lang="bn" className="font-semibold text-foreground">
              বেচে দাও
            </span>{" "}
            means “sell it off”. It is what people say when a cousin asks about
            the old bicycle on the balcony. We built a place for that moment.
          </p>
          <p className="text-lg text-muted-foreground">
            Bechedaw.com is a community marketplace for pre-owned goods in
            Bangladesh. People list what they have finished with, and others
            find it for less than new.
          </p>
          <Link href="/listings" className={buttonVariants({ size: "lg" })}>
            Browse listings
          </Link>
        </div>
        <div className="relative aspect-4/3 overflow-hidden rounded-xl bg-muted">
          <Image
            src="https://images.unsplash.com/photo-1445205170230-053b83016050?auto=format&fit=crop&w=1200&h=900&q=80"
            alt="A rail of clothes ready for a second owner"
            fill
            preload
            sizes="(min-width: 1024px) 600px, 100vw"
            className="object-cover"
          />
        </div>
      </section>

      <div className="bg-muted">
        <section className="mx-auto w-full max-w-7xl px-4 py-14 sm:px-6 sm:py-20">
          <h2 className="mb-8 max-w-2xl text-3xl leading-tight font-extrabold font-stretch-115% sm:text-4xl">
            What goes wrong in buy-and-sell groups, and what we do about it
          </h2>
          <dl className="divide-y divide-input border-y border-input">
            {problems.map(({ before, after }) => (
              <div
                key={before}
                className="grid gap-2 py-6 md:grid-cols-[1fr_1.4fr] md:gap-12"
              >
                <dt className="text-xl leading-snug font-bold">{before}</dt>
                <dd className="text-lg text-muted-foreground">{after}</dd>
              </div>
            ))}
          </dl>
        </section>
      </div>
      <SellBanner />
    </>
  )
}
