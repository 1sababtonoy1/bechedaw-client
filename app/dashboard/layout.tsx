import type { Metadata } from "next"

import { SiteShell } from "@/components/layout/site-shell"

export const metadata: Metadata = {
  title: "Dashboard",
  robots: { index: false },
}

// Phase 5 replaces this with the sidebar layout. Access is checked in each
// page, because layouts do not run again on client navigation.
export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <SiteShell>
      <div className="mx-auto w-full max-w-7xl flex-1 px-4 py-12 sm:px-6">
        {children}
      </div>
    </SiteShell>
  )
}
