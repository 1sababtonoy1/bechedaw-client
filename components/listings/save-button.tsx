"use client"

import { HeartIcon } from "lucide-react"
import { motion } from "motion/react"

import { Button } from "@/components/ui/button"
import { useWishlist } from "@/hooks/use-wishlist"
import { cn } from "@/lib/utils"

export function SaveButton({
  listingId,
  title,
  withLabel = false,
  className,
}: {
  listingId: string
  title: string
  withLabel?: boolean
  className?: string
}) {
  const { isSaved, toggle, canSave } = useWishlist(listingId)
  if (!canSave) return null

  return (
    <Button
      type="button"
      variant="outline"
      size={withLabel ? "lg" : "icon"}
      aria-pressed={isSaved}
      aria-label={withLabel ? undefined : `Save ${title}`}
      onClick={toggle}
      className={cn("dark:bg-background", className)}
    >
      <motion.span
        key={String(isSaved)}
        initial={isSaved ? { scale: 0.6 } : false}
        animate={{ scale: 1 }}
        transition={{ type: "spring", stiffness: 500, damping: 12 }}
      >
        <HeartIcon
          className={cn("size-5", isSaved && "fill-primary text-primary")}
        />
      </motion.span>
      {withLabel && (isSaved ? "Saved" : "Save for later")}
    </Button>
  )
}
