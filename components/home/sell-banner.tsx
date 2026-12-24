import { HangingTag } from "@/components/brand/hanging-tag"
import { SellingLink } from "@/components/shared/selling-link"

export function SellBanner() {
  return (
    <section className="overflow-hidden border-b border-ink-muted/25 bg-ink text-ink-foreground">
      <div className="mx-auto grid max-w-7xl items-center gap-8 px-4 sm:px-6 md:grid-cols-[1fr_auto] md:gap-16">
        <div className="space-y-5 pt-14 md:py-20">
          <h2 className="max-w-xl text-4xl leading-tight font-extrabold font-stretch-115% sm:text-5xl">
            Something at home has not moved in a year
          </h2>
          <p className="max-w-lg text-lg text-ink-muted">
            Someone nearby is looking for it. Apply once, and list items as soon
            as you are approved. Listing is free.
          </p>
          <SellingLink className="bg-white text-ink hover:bg-white/90" />
        </div>
        <div className="justify-self-center pb-14 md:self-start md:px-12">
          <HangingTag className="w-64">
            <p className="text-5xl leading-none font-extrabold font-stretch-90%">
              Sell it off
            </p>
            <p lang="bn" className="mt-3 text-3xl leading-none font-bold">
              বেচে দাও
            </p>
          </HangingTag>
        </div>
      </div>
    </section>
  )
}
