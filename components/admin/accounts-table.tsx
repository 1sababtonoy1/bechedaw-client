"use client"

import Link from "next/link"
import { keepPreviousData, useQuery } from "@tanstack/react-query"
import { UsersRoundIcon } from "lucide-react"

import { AccountActions } from "@/components/admin/account-actions"
import { DataTable, type Column } from "@/components/dashboard/data-table"
import { StatusBadge } from "@/components/dashboard/status-badge"
import {
  FilterSelect,
  SearchField,
  Toolbar,
} from "@/components/dashboard/toolbar"
import { UserAvatar } from "@/components/shared/user-avatar"
import { buttonVariants } from "@/components/ui/button"
import { useQueryParams } from "@/hooks/use-query-params"
import { api, type PageMeta } from "@/lib/api"
import { formatDate } from "@/lib/format"
import type { Account } from "@/lib/types"

export type ManagedAccount = Account & { isBanned: boolean | null }

export function AccountState({ account }: { account: ManagedAccount }) {
  return (
    <span className="inline-flex flex-wrap gap-1">
      {account.role === "seller" && account.sellerStatus && (
        <StatusBadge kind="review" status={account.sellerStatus} />
      )}
      {account.isSuspended && <StatusBadge kind="account" status="suspended" />}
      {account.isBanned && <StatusBadge kind="account" status="banned" />}
      {account.role !== "seller" && !account.isBanned && (
        <StatusBadge kind="account" status="active" />
      )}
    </span>
  )
}

export function AccountsTable({ kind }: { kind: "users" | "sellers" }) {
  const isSellers = kind === "sellers"
  const { values, set, hrefForPage } = useQueryParams(
    "search",
    "sellerStatus",
    "banned"
  )
  const base = `/dashboard/admin/${kind}`
  const query = useQuery({
    queryKey: ["accounts", kind, values],
    queryFn: () =>
      api<ManagedAccount[], PageMeta>(`/admin/${kind}`, { query: values }),
    placeholderData: keepPreviousData,
  })

  const columns: Column<ManagedAccount>[] = [
    {
      header: isSellers ? "Seller" : "User",
      isTitle: true,
      cell: (account) => (
        <span className="flex items-center gap-3">
          <UserAvatar name={account.name} image={account.profileImage} />
          <span className="min-w-0">
            <Link
              href={`${base}/${account._id}`}
              className="block truncate font-semibold hover:underline"
            >
              {isSellers && account.businessName
                ? account.businessName
                : account.name}
            </Link>
            <span className="block truncate text-sm text-muted-foreground">
              {account.email}
            </span>
          </span>
        </span>
      ),
    },
    ...(isSellers
      ? [
          {
            header: "Owner",
            cell: (account: ManagedAccount) => account.name,
          },
        ]
      : []),
    { header: "Phone", cell: ({ phone }) => phone || "Not given" },
    { header: "Joined", cell: ({ createdAt }) => formatDate(createdAt) },
    {
      header: "Status",
      cell: (account) => <AccountState account={account} />,
    },
    {
      header: "Actions",
      isActions: true,
      align: "right",
      cell: (account) => (
        <span className="inline-flex flex-wrap gap-2 lg:flex-nowrap lg:justify-end">
          <Link
            href={`${base}/${account._id}`}
            aria-label={`Open ${account.name}`}
            className={buttonVariants({ variant: "secondary", size: "sm" })}
          >
            Open
          </Link>
          <AccountActions account={account} />
        </span>
      ),
    },
  ]

  return (
    <>
      <Toolbar>
        <SearchField
          label="Search by name or email"
          value={values.search}
          onSearch={(search) => set({ search })}
        />
        {isSellers ? (
          <FilterSelect
            label="Seller status"
            value={values.sellerStatus}
            options={[
              { value: "", label: "Every status" },
              { value: "pending", label: "Pending" },
              { value: "approved", label: "Approved" },
              { value: "rejected", label: "Rejected" },
            ]}
            onChange={(sellerStatus) => set({ sellerStatus })}
          />
        ) : (
          <FilterSelect
            label="Account status"
            value={values.banned}
            options={[
              { value: "", label: "Active and banned" },
              { value: "false", label: "Active" },
              { value: "true", label: "Banned" },
            ]}
            onChange={(banned) => set({ banned })}
          />
        )}
      </Toolbar>
      <DataTable
        caption={isSellers ? "Sellers" : "Users"}
        columns={columns}
        query={query}
        rowKey={({ _id }) => _id}
        hrefForPage={hrefForPage}
        empty={{
          icon: UsersRoundIcon,
          title: "No account matches",
          description: "Try another name, email or status.",
        }}
      />
    </>
  )
}
