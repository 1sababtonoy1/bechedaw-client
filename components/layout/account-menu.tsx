"use client"

import Link from "next/link"
import {
  LayoutDashboardIcon,
  LogOutIcon,
  ShoppingBagIcon,
  TagsIcon,
  UserRoundIcon,
  type LucideIcon,
} from "lucide-react"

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
import { accountLinks, roleNames } from "@/lib/roles"
import { cn } from "@/lib/utils"

// The same icons as in the dashboard sidebar.
const icons: Record<string, LucideIcon> = {
  Dashboard: LayoutDashboardIcon,
  "My listings": TagsIcon,
  "My orders": ShoppingBagIcon,
  "Profile settings": UserRoundIcon,
}

const itemStyle =
  "cursor-pointer gap-3 rounded-lg px-3 py-2.5 text-base font-medium [&_svg]:size-5"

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
      <DropdownMenuContent
        align="end"
        sideOffset={8}
        className="w-72 max-w-[calc(100vw-2rem)] rounded-xl p-0 shadow-xl"
      >
        <DropdownMenuGroup>
          <DropdownMenuLabel className="flex items-center gap-3 p-4 text-foreground">
            <UserAvatar
              name={user.name}
              image={user.image}
              className="size-12 *:data-[slot=avatar-fallback]:text-base"
            />
            <span className="min-w-0 flex-1">
              <span className="flex items-center gap-2">
                <span className="truncate text-base leading-snug font-bold">
                  {user.name}
                </span>
                <span className="shrink-0 rounded-md bg-secondary px-1.5 py-0.5 text-xs font-semibold text-secondary-foreground">
                  {roleNames[user.role ?? "user"]}
                </span>
              </span>
              <span className="block truncate text-sm font-normal text-muted-foreground">
                {user.email}
              </span>
            </span>
          </DropdownMenuLabel>
          <DropdownMenuSeparator className="mx-0 my-0" />
          <div className="p-1.5">
            {accountLinks(user).map(({ label, href }) => {
              const Icon = icons[label]
              return (
                <DropdownMenuItem
                  key={href}
                  render={<Link href={href} />}
                  className={itemStyle}
                >
                  {Icon && <Icon className="text-brand" strokeWidth={1.75} />}
                  {label}
                </DropdownMenuItem>
              )
            })}
          </div>
        </DropdownMenuGroup>
        <DropdownMenuSeparator className="mx-0 my-0" />
        <div className="p-1.5">
          <DropdownMenuItem
            onClick={signOut}
            disabled={isSigningOut}
            className={itemStyle}
          >
            <LogOutIcon className="text-muted-foreground" strokeWidth={1.75} />
            Log out
          </DropdownMenuItem>
        </div>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
