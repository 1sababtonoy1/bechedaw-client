export type Role = "admin" | "user" | "seller"
export type SellerStatus = "pending" | "approved" | "rejected"
export type Area = "admin" | "user" | "seller"

type Account = { role?: string | null; sellerStatus?: string | null }

export const isApprovedSeller = ({ role, sellerStatus }: Account) =>
  role === "seller" && sellerStatus === "approved"

// Where the Dashboard link goes. Sellers waiting for approval land on their
// status page.
export const dashboardPath = ({ role }: Account) =>
  role === "admin"
    ? "/dashboard/admin"
    : role === "seller"
      ? "/dashboard/seller"
      : "/dashboard/user"

// Sellers who are not approved yet can still buy, so they use the buyer pages.
export function canOpen(area: Area, account: Account) {
  if (area === "admin") return account.role === "admin"
  if (area === "seller") return account.role === "seller"
  return (
    account.role === "user" ||
    (account.role === "seller" && !isApprovedSeller(account))
  )
}

export function accountLinks(account: Account) {
  const approved = isApprovedSeller(account)
  const area = approved ? "/dashboard/seller" : "/dashboard/user"
  return [
    { label: "Dashboard", href: dashboardPath(account) },
    ...(approved
      ? [{ label: "My listings", href: "/dashboard/seller/listings" }]
      : []),
    // Admin accounts cannot buy, so they have no orders.
    ...(account.role === "admin"
      ? []
      : [
          {
            label: "My orders",
            href: approved ? `${area}/purchases` : `${area}/orders`,
          },
        ]),
    {
      label: "Profile settings",
      href:
        account.role === "admin"
          ? "/dashboard/admin/profile"
          : `${area}/profile`,
    },
  ]
}

// Only paths on this site. "//evil.example" and "/\evil.example" are not.
export const safePath = (path: string | null | undefined) =>
  path && /^\/(?![/\\])/.test(path) ? path : null

export const roleNames: Record<string, string> = {
  admin: "Admin",
  seller: "Seller",
  user: "Buyer",
}
