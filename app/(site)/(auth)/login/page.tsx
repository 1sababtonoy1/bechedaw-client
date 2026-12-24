import type { Metadata } from "next"
import { redirect } from "next/navigation"

import { AuthPanel } from "@/components/auth/auth-panel"
import { LoginForm } from "@/components/auth/login-form"
import { dashboardPath, safePath } from "@/lib/roles"
import { getSession } from "@/lib/session"

export const metadata: Metadata = { title: "Log in" }

// BetterAuth adds ?error= when a Google login fails.
const notices: Record<string, string> = {
  banned: "This account has been banned. Contact support for help.",
  access_denied: "Google login was cancelled.",
}

export default async function LoginPage({ searchParams }: PageProps<"/login">) {
  const { next: rawNext, error } = await searchParams
  const next = safePath(typeof rawNext === "string" ? rawNext : null)
  const session = await getSession()
  if (session) redirect(next ?? dashboardPath(session.user))

  return (
    <AuthPanel
      title="Log in"
      description={
        next
          ? "Log in to continue to that page."
          : "Pick up your orders, saved items and listings where you left them."
      }
      tag={
        <div className="space-y-3">
          <p className="text-4xl leading-none font-extrabold font-stretch-90%">
            Good to see you again.
          </p>
          <p className="text-lg leading-snug font-medium">
            New second-hand finds are waiting.
          </p>
        </div>
      }
    >
      <LoginForm
        next={next}
        notice={
          typeof error === "string"
            ? (notices[error] ?? "Google login did not work. Please try again.")
            : undefined
        }
      />
    </AuthPanel>
  )
}
