import {
  BanknoteIcon,
  ChartNoAxesCombinedIcon,
  HeartIcon,
  LayoutDashboardIcon,
  PackageIcon,
  PlusIcon,
  ShapesIcon,
  ShoppingBagIcon,
  StarIcon,
  StoreIcon,
  TagsIcon,
  TruckIcon,
  UserRoundIcon,
  UsersRoundIcon,
  type LucideIcon,
} from "lucide-react"

import { isApprovedSeller, type Area } from "@/lib/roles"

export type NavItem = { label: string; href: string; icon: LucideIcon }

const item = (label: string, href: string, icon: LucideIcon): NavItem => ({
  label,
  href: `/dashboard${href}`,
  icon,
})

const navigation: Record<Area, NavItem[]> = {
  user: [
    item("Overview", "/user", LayoutDashboardIcon),
    item("My orders", "/user/orders", ShoppingBagIcon),
    item("Payments", "/user/payments", BanknoteIcon),
    item("Wishlist", "/user/wishlist", HeartIcon),
    item("My reviews", "/user/reviews", StarIcon),
    item("Become a seller", "/user/become-seller", StoreIcon),
    item("Profile", "/user/profile", UserRoundIcon),
  ],
  seller: [
    item("Overview", "/seller", LayoutDashboardIcon),
    item("My listings", "/seller/listings", TagsIcon),
    item("Create listing", "/seller/listings/create", PlusIcon),
    item("My sales", "/seller/sales", TruckIcon),
    item("My purchases", "/seller/purchases", ShoppingBagIcon),
    item("Payments", "/seller/payments", BanknoteIcon),
    item("Wishlist", "/seller/wishlist", HeartIcon),
    item("Reviews", "/seller/reviews", StarIcon),
    item("Profile", "/seller/profile", UserRoundIcon),
  ],
  admin: [
    item("Overview", "/admin", LayoutDashboardIcon),
    item("Users", "/admin/users", UsersRoundIcon),
    item("Sellers", "/admin/sellers", StoreIcon),
    item("Listings", "/admin/listings", TagsIcon),
    item("Categories", "/admin/categories", ShapesIcon),
    item("Orders", "/admin/orders", PackageIcon),
    item("Transactions", "/admin/transactions", BanknoteIcon),
    item("Reviews", "/admin/reviews", StarIcon),
    item("Analytics", "/admin/analytics", ChartNoAxesCombinedIcon),
    item("Profile", "/admin/profile", UserRoundIcon),
  ],
}

export function navigationFor(user: {
  role?: string | null
  sellerStatus?: string | null
}) {
  if (user.role === "admin") return navigation.admin
  return isApprovedSeller(user) ? navigation.seller : navigation.user
}

// The longest match wins, so "Create listing" does not also light up
// "My listings".
export function currentItem(items: NavItem[], pathname: string) {
  return items
    .filter(({ href }) => pathname === href || pathname.startsWith(`${href}/`))
    .sort((a, b) => b.href.length - a.href.length)[0]
}
