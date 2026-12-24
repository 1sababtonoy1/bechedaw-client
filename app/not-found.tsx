import type { Metadata } from "next"
import Link from "next/link"

import { SiteShell } from "@/components/layout/site-shell"
import { MessagePage } from "@/components/shared/message-page"
import { buttonVariants } from "@/components/ui/button"

export const metadata: Metadata = { title: "Page not found" }

export default function NotFound() {
  return (
    <SiteShell>
      <MessagePage
        tag="404"
        title="There is nothing on this shelf"
        description="The page was moved, or the address has a typo. The item you want may still be for sale."
      >
        <Link href="/" className={buttonVariants({ size: "lg" })}>
          Go to the homepage
        </Link>
        <Link
          href="/listings"
          className={buttonVariants({ size: "lg", variant: "outline" })}
        >
          Browse listings
        </Link>
      </MessagePage>
    </SiteShell>
  )
}
