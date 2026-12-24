import Link from "next/link"

import { MessagePage } from "@/components/shared/message-page"
import { buttonVariants } from "@/components/ui/button"

export function NotFoundMessage() {
  return (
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
  )
}
