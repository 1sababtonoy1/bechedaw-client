"use client"

import Link from "next/link"

import { buttonVariants } from "@/components/ui/button"
import { useSellingPath } from "@/hooks/use-account"
import { cn } from "@/lib/utils"

export function SellingLink({ className }: { className?: string }) {
  return (
    <Link
      href={useSellingPath()}
      className={cn(buttonVariants({ size: "lg" }), className)}
    >
      Start Selling
    </Link>
  )
}
