import Link from "next/link"

import { buttonVariants } from "@/components/ui/button"

// Phase 4 replaces this with the full home page.
export default function HomePage() {
  return (
    <section className="mx-auto w-full max-w-7xl flex-1 px-4 py-20 sm:px-6">
      <h1 className="max-w-3xl text-5xl leading-[1.05] font-extrabold font-stretch-115% sm:text-6xl">
        Sell what you no longer need. Find what you do.
      </h1>
      <p className="mt-5 max-w-xl text-lg text-muted-foreground">
        Bechedaw is a marketplace for pre-owned goods, with verified sellers,
        reviewed listings and secure payment.
      </p>
      <div className="mt-8 flex flex-wrap gap-3">
        <Link
          href="/register?type=sell"
          className={buttonVariants({ size: "lg" })}
        >
          Start selling
        </Link>
        <Link
          href="/listings"
          className={buttonVariants({ size: "lg", variant: "outline" })}
        >
          Explore listings
        </Link>
      </div>
    </section>
  )
}
