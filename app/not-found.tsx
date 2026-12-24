import type { Metadata } from "next"

import { SiteShell } from "@/components/layout/site-shell"
import { NotFoundMessage } from "@/components/shared/not-found-message"

export const metadata: Metadata = { title: "Page not found" }

// For addresses that match no route. Those have no layout of their own.
export default function NotFound() {
  return (
    <SiteShell>
      <NotFoundMessage />
    </SiteShell>
  )
}
