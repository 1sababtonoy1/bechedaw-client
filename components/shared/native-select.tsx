import { ChevronDownIcon } from "lucide-react"

import { cn } from "@/lib/utils"

// The browser's own menu: fast, accessible and right on phones.
export function NativeSelect({
  className,
  ...props
}: React.ComponentProps<"select">) {
  return (
    <span className={cn("relative block", className)}>
      <select
        className="h-10 w-full cursor-pointer appearance-none rounded-lg border border-input bg-background pr-9 pl-3 text-base outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 aria-invalid:border-destructive md:text-sm dark:bg-muted"
        {...props}
      />
      <ChevronDownIcon
        aria-hidden
        className="pointer-events-none absolute top-3 right-3 size-4"
      />
    </span>
  )
}
