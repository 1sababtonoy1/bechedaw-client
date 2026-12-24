"use client"

import Link from "next/link"
import { LogOutIcon } from "lucide-react"

import { useSignOut } from "@/components/layout/use-sign-out"
import { UserAvatar } from "@/components/shared/user-avatar"
import { buttonVariants } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { Skeleton } from "@/components/ui/skeleton"
import { useSession } from "@/lib/auth-client"
import { initials } from "@/lib/format"
import { accountLinks } from "@/lib/roles"
import { cn } from "@/lib/utils"

export function AccountMenu() {
  const { data: session, isPending } = useSession()
  const { signOut, isSigningOut } = useSignOut()

  if (isPending) return <Skeleton className="size-10 rounded-full" />

  if (!session) {
    return (
      <div className="flex items-center gap-2">
        <Link href="/login" className={buttonVariants({ variant: "ghost" })}>
          Log in
        </Link>
        <Link
          href="/register"
          className={cn(buttonVariants(), "hidden sm:inline-flex")}
        >
          Register
        </Link>
      </div>
    )
  }

  const { user } = session
  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        // Starts with the visible initials, so voice control can find it.
        aria-label={`${initials(user.name)}, account menu`}
        className="rounded-full outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
      >
        <UserAvatar name={user.name} image={user.image} size="lg" />
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-60">
        <DropdownMenuGroup>
          <DropdownMenuLabel>
            <span className="block truncate text-base font-semibold text-foreground">
              {user.name}
            </span>
            <span className="block truncate text-sm font-normal">
              {user.email}
            </span>
          </DropdownMenuLabel>
          <DropdownMenuSeparator />
          {accountLinks(user).map(({ label, href }) => (
            <DropdownMenuItem
              key={href}
              render={<Link href={href} />}
              className="py-2"
            >
              {label}
            </DropdownMenuItem>
          ))}
        </DropdownMenuGroup>
        <DropdownMenuSeparator />
        <DropdownMenuItem
          onClick={signOut}
          disabled={isSigningOut}
          className="py-2"
        >
          <LogOutIcon />
          Log out
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
