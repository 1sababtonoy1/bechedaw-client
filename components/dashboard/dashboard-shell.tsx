"use client"

import { useState } from "react"
import Link from "next/link"
import { usePathname } from "next/navigation"
import { MenuIcon } from "lucide-react"
import { motion } from "motion/react"

import { Logo } from "@/components/brand/logo"
import {
  currentItem,
  navigationFor,
  type NavItem,
} from "@/components/dashboard/nav"
import { AccountMenu } from "@/components/layout/account-menu"
import { NotificationBell } from "@/components/layout/notification-bell"
import { ThemeToggle } from "@/components/layout/theme-toggle"
import { Button, buttonVariants } from "@/components/ui/button"
import {
  Sheet,
  SheetContent,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet"
import { useSession } from "@/lib/auth-client"

type User = {
  name: string
  role?: string | null
  sellerStatus?: string | null
}

const roleNames: Record<string, string> = {
  admin: "Admin",
  seller: "Seller",
  user: "Buyer",
}

function Navigation({
  items,
  layoutId,
  onNavigate,
}: {
  items: NavItem[]
  layoutId: string
  onNavigate?: () => void
}) {
  const current = currentItem(items, usePathname())
  return (
    <nav aria-label="Dashboard" className="flex flex-col gap-1">
      {items.map((navItem) => {
        const { label, href, icon: Icon } = navItem
        const isCurrent = navItem === current
        return (
          <Link
            key={href}
            href={href}
            onClick={onNavigate}
            aria-current={isCurrent ? "page" : undefined}
            className="relative flex items-center gap-3 rounded-lg px-3 py-2.5 font-medium text-ink-muted transition-colors outline-none hover:text-ink-foreground focus-visible:ring-3 focus-visible:ring-sidebar-ring aria-[current=page]:text-ink-foreground"
          >
            {isCurrent && (
              <motion.span
                layoutId={layoutId}
                className="absolute inset-0 rounded-lg bg-sidebar-accent"
                transition={{ type: "spring", stiffness: 500, damping: 42 }}
              />
            )}
            <Icon aria-hidden className="relative size-5" strokeWidth={1.75} />
            <span className="relative">{label}</span>
          </Link>
        )
      })}
    </nav>
  )
}

export function DashboardShell({
  user: initialUser,
  children,
}: {
  user: User
  children: React.ReactNode
}) {
  const [isOpen, setIsOpen] = useState(false)
  // The server's copy is there at once; the live one follows later changes.
  const { data: session } = useSession()
  const user = session?.user ?? initialUser
  const items = navigationFor(user)

  return (
    <div className="min-h-svh lg:grid lg:grid-cols-[15.5rem_1fr]">
      <a
        href="#content"
        className="sr-only z-50 rounded-lg bg-primary px-4 py-2 font-semibold text-primary-foreground focus:not-sr-only focus:fixed focus:top-3 focus:left-3"
      >
        Skip to content
      </a>
      <aside className="on-ink sticky top-0 hidden h-svh flex-col gap-8 overflow-y-auto bg-ink px-4 py-5 text-ink-foreground lg:flex">
        <Logo className="px-2" />
        <Navigation items={items} layoutId="sidebar-current" />
      </aside>

      <div className="flex min-w-0 flex-col">
        <header className="sticky top-0 z-30 flex h-16 items-center gap-2 border-b bg-background px-4 sm:px-6">
          <Sheet open={isOpen} onOpenChange={setIsOpen}>
            <SheetTrigger
              render={
                <Button
                  variant="ghost"
                  size="icon"
                  aria-label="Open dashboard menu"
                  className="-ml-2 lg:hidden"
                />
              }
            >
              <MenuIcon className="size-5" />
            </SheetTrigger>
            <SheetContent
              side="left"
              className="on-ink overflow-y-auto bg-ink px-4 py-5 text-ink-foreground"
            >
              <SheetTitle className="sr-only">Dashboard menu</SheetTitle>
              <Logo className="mb-4 px-2" />
              <Navigation
                items={items}
                layoutId="sheet-current"
                onNavigate={() => setIsOpen(false)}
              />
            </SheetContent>
          </Sheet>
          <Link
            href="/listings"
            className={buttonVariants({
              variant: "ghost",
              className: "-ml-2 hidden sm:inline-flex",
            })}
          >
            Back to the marketplace
          </Link>
          <div className="ml-auto flex items-center gap-1 sm:gap-2">
            <ThemeToggle />
            <NotificationBell />
            <div className="hidden min-w-0 text-right leading-tight sm:block">
              <p className="max-w-40 truncate font-semibold">{user.name}</p>
              <p className="text-sm text-muted-foreground">
                {roleNames[user.role ?? "user"]}
              </p>
            </div>
            <AccountMenu />
          </div>
        </header>
        <main id="content" className="flex-1 px-4 py-6 sm:px-6 sm:py-8">
          {children}
        </main>
      </div>
    </div>
  )
}
