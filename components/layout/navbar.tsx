"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { motion } from "motion/react"

import { Logo } from "@/components/brand/logo"
import { AccountMenu } from "@/components/layout/account-menu"
import { MobileMenu } from "@/components/layout/mobile-menu"
import { isCurrent, navLinks } from "@/components/layout/nav-links"
import { SearchForm } from "@/components/layout/search-form"
import { NotificationBell } from "@/components/layout/notification-bell"
import { ThemeToggle } from "@/components/layout/theme-toggle"

export function Navbar() {
  const pathname = usePathname()

  return (
    <header className="sticky top-0 z-40 border-b bg-background">
      <div className="mx-auto max-w-7xl px-4 sm:px-6">
        <div className="flex h-16 items-center gap-3 md:gap-6 lg:gap-8">
          <Logo />
          <SearchForm className="hidden flex-1 md:block" />
          <div className="ml-auto flex items-center min-[400px]:gap-1 sm:gap-2">
            <ThemeToggle />
            <NotificationBell />
            <AccountMenu />
            <MobileMenu />
          </div>
        </div>
        <SearchForm className="pb-3 md:hidden" />
        <nav aria-label="Main" className="-mx-3 hidden lg:flex">
          {navLinks.map(({ label, href }) => {
            const current = isCurrent(pathname, href)
            return (
              <Link
                key={href}
                href={href}
                aria-current={current ? "page" : undefined}
                className="relative rounded-md px-3 pt-1 pb-3 font-medium text-muted-foreground transition-colors outline-none hover:text-foreground focus-visible:ring-3 focus-visible:ring-ring/50 aria-[current=page]:text-foreground"
              >
                {label}
                {current && (
                  <motion.span
                    layoutId="nav-current"
                    className="absolute inset-x-3 bottom-0 h-1 rounded-t-sm bg-primary"
                    transition={{ type: "spring", stiffness: 500, damping: 40 }}
                  />
                )}
              </Link>
            )
          })}
        </nav>
      </div>
    </header>
  )
}
