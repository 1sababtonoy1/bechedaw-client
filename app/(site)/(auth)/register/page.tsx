import type { Metadata } from "next"
import { redirect } from "next/navigation"

import { RegisterForm } from "@/components/auth/register-form"
import { dashboardPath, safePath } from "@/lib/roles"
import { getSession } from "@/lib/session"

export const metadata: Metadata = { title: "Create an account" }

export default async function RegisterPage({
  searchParams,
}: PageProps<"/register">) {
  const { next: rawNext, type } = await searchParams
  const next = safePath(typeof rawNext === "string" ? rawNext : null)
  const session = await getSession()
  if (session) redirect(next ?? dashboardPath(session.user))

  return (
    <RegisterForm next={next} defaultType={type === "sell" ? "sell" : "buy"} />
  )
}
