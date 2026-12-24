import Link from "next/link"

import { FeaturedListings } from "@/components/home/featured-listings"
import { Hero } from "@/components/home/hero"
import { HowItWorks } from "@/components/home/how-it-works"
import { SellBanner } from "@/components/home/sell-banner"
import { Testimonials } from "@/components/home/testimonials"
import { WhyChoose } from "@/components/home/why-choose"
import { CategoryGrid } from "@/components/listings/category-grid"
import { Section } from "@/components/shared/section"
import { buttonVariants } from "@/components/ui/button"

export default function HomePage() {
  return (
    <>
      <Hero />
      <FeaturedListings />
      <HowItWorks />
      <Section
        title="Popular categories"
        description="Start with the shelves people visit most."
        action={
          <Link
            href="/categories"
            className={buttonVariants({ variant: "outline" })}
          >
            See all categories
          </Link>
        }
      >
        <CategoryGrid
          limit={6}
          className="grid-cols-2 md:grid-cols-3 xl:grid-cols-6"
        />
      </Section>
      <WhyChoose />
      <Testimonials />
      <SellBanner />
    </>
  )
}
