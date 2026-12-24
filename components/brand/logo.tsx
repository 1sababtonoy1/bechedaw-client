import Link from "next/link"

import { cn } from "@/lib/utils"

// A "b" whose bowl is a price tag: the counter of the letter is the punched
// hole. app/icon.svg uses the same path.
export function LogoMark({ className }: { className?: string }) {
  return (
    <svg viewBox="5 3 22.500 26" aria-hidden className={cn("h-8", className)}>
      <path
        fill="currentColor"
        fillRule="evenodd"
        d="M6 4h6.5v8.5h6L26.500 20.250 18.500 28H6zM15 16.600a3.650 3.650 0 1 0 0 7.300 3.650 3.650 0 0 0 0-7.300z"
      />
    </svg>
  )
}

export function Logo({ className }: { className?: string }) {
  return (
    <Link
      href="/"
      aria-label="Bechedaw.com home"
      className={cn(
        "flex shrink-0 items-center gap-2 rounded-md outline-none focus-visible:ring-3 focus-visible:ring-ring/50",
        className
      )}
    >
      <LogoMark className="text-primary in-[.on-ink]:text-tag" />
      <span className="translate-y-0.5 text-2xl leading-none font-extrabold tracking-tight font-stretch-115% max-[350px]:sr-only">
        Bechedaw
      </span>
    </Link>
  )
}
