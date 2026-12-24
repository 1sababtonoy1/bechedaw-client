import type { Metadata } from "next"
import Link from "next/link"

import { MessagePage } from "@/components/shared/message-page"
import { buttonVariants } from "@/components/ui/button"
import { dashboardPath } from "@/lib/roles"
import { getSession } from "@/lib/session"

export const metadata: Metadata = { title: "No access" }

export default async function UnauthorizedPage() {
  const session = await getSession()
  return (
    <MessagePage
      tag="403"
      title="This page is not for your account"
      description="Your account type cannot open that page. If you think it should, contact us and we will look into it."
    >
      <Link href="/" className={buttonVariants({ size: "lg" })}>
        Go to the homepage
      </Link>
      <Link
        href={session ? dashboardPath(session.user) : "/login"}
        className={buttonVariants({ size: "lg", variant: "outline" })}
      >
        {session ? "Open my dashboard" : "Log in"}
      </Link>
    </MessagePage>
  )
}
