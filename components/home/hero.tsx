"use client"

import Image from "next/image"
import Link from "next/link"
import { useQuery } from "@tanstack/react-query"
import { motion } from "motion/react"

import { PriceTag } from "@/components/brand/price-tag"
import { SellingLink } from "@/components/shared/selling-link"
import { buttonVariants } from "@/components/ui/button"
import { featuredQuery } from "@/lib/queries"
import type { ListingCard } from "@/lib/types"
import { cn } from "@/lib/utils"

// How far each item hangs below the line, and which way it swings in.
const hooks = [
  { drop: "h-10", from: 7, visible: "flex" },
  { drop: "h-20", from: -9, visible: "flex" },
  { drop: "h-8", from: 8, visible: "hidden sm:flex" },
  { drop: "h-16", from: -7, visible: "hidden lg:flex" },
  { drop: "h-11", from: 9, visible: "hidden xl:flex" },
]

function HangingItem({
  listing,
  index,
}: {
  listing?: ListingCard
  index: number
}) {
  const { drop, from, visible } = hooks[index]
  return (
    <motion.li
      className={cn("w-40 flex-col items-center sm:w-52", visible)}
      style={{ originX: 0.5, originY: 0 }}
      initial={{ rotate: from }}
      animate={{ rotate: from / -6 }}
      whileHover={{ rotate: from / 3 }}
      transition={{ type: "spring", stiffness: 26, damping: 3 }}
    >
      <span aria-hidden className={cn("w-0.5 bg-white/70", drop)} />
      {listing ? (
        <Link
          href={`/listings/${listing._id}`}
          className="relative block w-full bg-white p-2 pb-3 text-ink outline-none focus-visible:ring-4 focus-visible:ring-tag"
        >
          <span className="relative block aspect-4/3">
            <Image
              src={listing.image}
              alt=""
              fill
              preload={index < 2}
              sizes="208px"
              className="object-cover"
            />
          </span>
          <PriceTag
            price={listing.price}
            className="absolute right-0 bottom-9 -rotate-6 text-lg sm:text-xl"
          />
          <span className="mt-2 block truncate text-sm font-semibold">
            {listing.title}
          </span>
        </Link>
      ) : (
        <span className="block w-full bg-white/25 p-2 pb-3">
          <span className="block aspect-4/3 bg-white/20" />
          <span className="mt-2 block h-5" />
        </span>
      )}
    </motion.li>
  )
}

export function Hero() {
  const { data, isPending } = useQuery(featuredQuery)
  const items = isPending ? hooks.map(() => undefined) : (data ?? [])

  return (
    <section className="overflow-hidden bg-hero text-white">
      <div className="mx-auto max-w-7xl px-4 pt-14 sm:px-6 sm:pt-20">
        <h1 className="max-w-4xl text-5xl leading-[1.02] font-extrabold font-stretch-115% sm:text-6xl lg:text-7xl">
          Sell what you no longer need. Find what you do.
        </h1>
        <div className="mt-6 flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
          <p className="max-w-xl text-lg sm:text-xl">
            Bechedaw is a community marketplace for pre-owned goods. Sellers are
            verified, listings are reviewed, and your payment is secure.
          </p>
          <div className="flex flex-wrap gap-3">
            <SellingLink className="bg-white text-ink hover:bg-white/90" />
            <Link
              href="/listings"
              className={cn(
                buttonVariants({ size: "lg", variant: "outline" }),
                "border-white bg-transparent text-white hover:bg-white/15 hover:text-white dark:border-white dark:bg-transparent dark:hover:bg-white/15"
              )}
            >
              Explore Listings
            </Link>
          </div>
        </div>
      </div>
      {items.length > 0 && (
        <div className="mt-12 border-t-2 border-white/70">
          <ul
            aria-label="Featured items"
            className="mx-auto flex max-w-7xl items-start justify-around gap-4 px-4 pb-14 sm:px-6"
          >
            {items.slice(0, hooks.length).map((listing, index) => (
              <HangingItem
                key={listing?._id ?? index}
                listing={listing}
                index={index}
              />
            ))}
          </ul>
        </div>
      )}
      {items.length === 0 && <div className="h-16" />}
    </section>
  )
}
