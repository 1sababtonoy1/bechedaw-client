"use client"

import { useState } from "react"
import Image from "next/image"
import { AnimatePresence, motion } from "motion/react"

import { cn } from "@/lib/utils"

export function ListingGallery({
  images,
  title,
}: {
  images: string[]
  title: string
}) {
  const [index, setIndex] = useState(0)
  return (
    <div className="space-y-3">
      <div className="relative aspect-4/3 overflow-hidden rounded-xl bg-muted">
        <AnimatePresence initial={false}>
          <motion.div
            key={index}
            className="absolute inset-0"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
          >
            <Image
              src={images[index]}
              alt={`${title}, photo ${index + 1} of ${images.length}`}
              fill
              preload={index === 0}
              sizes="(min-width: 1024px) 700px, 100vw"
              className="object-cover"
            />
          </motion.div>
        </AnimatePresence>
      </div>
      {images.length > 1 && (
        <ul className="grid grid-cols-6 gap-2">
          {images.map((image, imageIndex) => (
            <li key={image}>
              <button
                type="button"
                aria-label={`Show photo ${imageIndex + 1}`}
                aria-current={imageIndex === index}
                onClick={() => setIndex(imageIndex)}
                className={cn(
                  "relative block aspect-4/3 w-full overflow-hidden rounded-md outline-none focus-visible:ring-3 focus-visible:ring-ring/50",
                  imageIndex === index
                    ? "ring-2 ring-primary"
                    : "opacity-70 hover:opacity-100"
                )}
              >
                <Image
                  src={image}
                  alt=""
                  fill
                  sizes="120px"
                  className="object-cover"
                />
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
