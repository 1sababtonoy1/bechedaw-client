"use client"

import { motion } from "motion/react"

import { cn } from "@/lib/utils"

// A large tag on a string. It swings once when it appears and again when
// touched, turning around the point where the string is tied.
export function HangingTag({
  children,
  className,
}: {
  children: React.ReactNode
  className?: string
}) {
  return (
    <motion.div
      className="flex w-fit flex-col items-center"
      style={{ originX: 0.5, originY: 0 }}
      initial={{ rotate: 9 }}
      animate={{ rotate: -2 }}
      whileHover={{ rotate: 3 }}
      transition={{ type: "spring", stiffness: 28, damping: 3.5 }}
    >
      <span aria-hidden className="-mb-8 h-32 w-0.5 bg-ink-muted" />
      <div
        className={cn(
          "bg-tag px-8 pt-16 pb-8 text-tag-foreground tag-shape-hanging",
          className
        )}
      >
        {children}
      </div>
    </motion.div>
  )
}
