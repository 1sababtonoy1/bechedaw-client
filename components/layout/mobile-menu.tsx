"use client"

import { useState } from "react"
import Link from "next/link"
import { usePathname } from "next/navigation"
import { MenuIcon } from "lucide-react"

import { isCurrent, navLinks } from "@/components/layout/nav-links"
import { Button, buttonVariants } from "@/components/ui/button"
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet"
import { useSession } from "@/lib/auth-client"

export function MobileMenu() {
  const [open, setOpen] = useState(false)
  const pathname = usePathname()
  const { data: session, isPending } = useSession()

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger
        render={
          <Button
            variant="ghost"
            size="icon"
            aria-label="Open menu"
            className="lg:hidden"
          />
        }
      >
        <MenuIcon className="size-5" />
      </SheetTrigger>
      <SheetContent>
        <SheetHeader>
          <SheetTitle className="text-lg font-bold">Menu</SheetTitle>
        </SheetHeader>
        <nav aria-label="Main" className="flex flex-col px-2">
          {navLinks.map(({ label, href }) => (
            <Link
              key={href}
              href={href}
              onClick={() => setOpen(false)}
              aria-current={isCurrent(pathname, href) ? "page" : undefined}
              className="rounded-lg px-3 py-3 text-lg font-medium hover:bg-muted aria-[current=page]:bg-secondary aria-[current=page]:font-bold"
            >
              {label}
            </Link>
          ))}
        </nav>
        {!session && !isPending && (
          <div className="mt-auto grid gap-2 p-4">
            <Link
              href="/register"
              onClick={() => setOpen(false)}
              className={buttonVariants({ size: "lg" })}
            >
              Register
            </Link>
            <Link
              href="/login"
              onClick={() => setOpen(false)}
              className={buttonVariants({ size: "lg", variant: "outline" })}
            >
              Log in
            </Link>
          </div>
        )}
      </SheetContent>
    </Sheet>
  )
}
