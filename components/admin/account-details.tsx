"use client"

import Link from "next/link"
import { useQuery } from "@tanstack/react-query"

import { AccountActions } from "@/components/admin/account-actions"
import {
  AccountState,
  type ManagedAccount,
} from "@/components/admin/accounts-table"
import { AdminOrdersTable } from "@/components/admin/admin-orders"
import {
  ApplicationCard,
  useApplications,
} from "@/components/admin/applications"
import { AdminListingsTable } from "@/components/admin/listings-table"
import { PageTitle } from "@/components/dashboard/page-title"
import { Panel } from "@/components/dashboard/panel"
import { LoadError } from "@/components/shared/load-error"
import { UserAvatar } from "@/components/shared/user-avatar"
import { buttonVariants } from "@/components/ui/button"
import { Skeleton } from "@/components/ui/skeleton"
import { api } from "@/lib/api"
import { formatDate } from "@/lib/format"

type View = "purchases" | "sales" | "listings"

function LatestApplication({ userId }: { userId: string }) {
  const { data } = useApplications({ user: userId, limit: "1" })
  const [application] = data?.data ?? []
  if (!application) return null
  return (
    <section className="space-y-3">
      <h2 className="text-xl font-bold">Seller application</h2>
      <ApplicationCard application={application} />
    </section>
  )
}

export function AccountDetails({ id, view }: { id: string; view?: string }) {
  const {
    data: account,
    error,
    isPending,
    refetch,
  } = useQuery({
    queryKey: ["accounts", "details", id],
    queryFn: async () => (await api<ManagedAccount>(`/admin/users/${id}`)).data,
  })
  if (isPending) return <Skeleton className="h-64 rounded-xl" />
  if (error) {
    return (
      <LoadError
        title="The account did not load"
        error={error}
        onRetry={refetch}
      />
    )
  }

  const isSeller = account.role === "seller"
  const views: { value: View; label: string }[] = [
    ...(isSeller
      ? [
          { value: "listings" as const, label: "Listings" },
          { value: "sales" as const, label: "Sales" },
        ]
      : []),
    { value: "purchases", label: "Purchases" },
  ]
  const current =
    views.find(({ value }) => value === view)?.value ?? views[0].value
  const facts = [
    ["Email", account.email],
    ["Phone", account.phone || "Not given"],
    ["Address", account.address || "Not given"],
    ["Joined", formatDate(account.createdAt)],
    ...(isSeller
      ? [
          ["Business", account.businessName || "Not given"],
          ["Sells", account.businessDescription || "Not given"],
        ]
      : []),
  ]

  return (
    <div className="space-y-8">
      <div>
        <PageTitle title={account.name}>
          <AccountActions account={account} size="default" />
        </PageTitle>
        <Panel title="Account" action={<AccountState account={account} />}>
          <div className="flex flex-col gap-5 sm:flex-row">
            <UserAvatar
              name={account.name}
              image={account.profileImage}
              className="size-20 text-2xl"
            />
            <dl className="grid flex-1 gap-x-8 gap-y-3 sm:grid-cols-2">
              {facts.map(([label, value]) => (
                <div key={label} className="min-w-0">
                  <dt className="text-sm text-muted-foreground">{label}</dt>
                  <dd className="break-words">{value}</dd>
                </div>
              ))}
            </dl>
          </div>
        </Panel>
      </div>
      <LatestApplication userId={id} />
      <section>
        <nav
          aria-label="Account activity"
          className="mb-4 flex flex-wrap gap-2"
        >
          {views.map(({ value, label }) => (
            <Link
              key={value}
              href={`?view=${value}`}
              scroll={false}
              aria-current={value === current ? "page" : undefined}
              className={buttonVariants({
                variant: value === current ? "secondary" : "ghost",
              })}
            >
              {label}
            </Link>
          ))}
        </nav>
        {current === "listings" && <AdminListingsTable sellerId={id} />}
        {current === "sales" && <AdminOrdersTable key="sales" sellerId={id} />}
        {current === "purchases" && (
          <AdminOrdersTable key="purchases" buyerId={id} />
        )}
      </section>
    </div>
  )
}
