import type { Metadata } from "next"

import { DashboardShell } from "@/components/dashboard/dashboard-shell"
import { getSession } from "@/lib/session"

export const metadata: Metadata = {
  title: "Dashboard",
  robots: { index: false },
}

// The layout only draws the frame. Access is checked in each page, because
// layouts do not run again on client navigation.
export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const session = await getSession()
  if (!session) return children
  const { name, role, sellerStatus } = session.user
  return (
    <DashboardShell user={{ name, role, sellerStatus }}>
      {children}
    </DashboardShell>
  )
}
