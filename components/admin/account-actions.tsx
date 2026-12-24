"use client"

import { useState } from "react"

import { ConfirmDialog } from "@/components/shared/confirm-dialog"
import { Button } from "@/components/ui/button"
import { useAction } from "@/hooks/use-action"
import { api } from "@/lib/api"
import { isApprovedSeller } from "@/lib/roles"
import type { Account } from "@/lib/types"

type Action = "ban" | "unban" | "suspend" | "restore" | "promote"

const texts: Record<
  Action,
  { label: string; title: string; text: string; destructive: boolean }
> = {
  ban: {
    label: "Ban",
    title: "Ban this account?",
    text: "The person is logged out at once and cannot log in again. Their listings are hidden.",
    destructive: true,
  },
  unban: {
    label: "Unban",
    title: "Unban this account?",
    text: "The person can log in and use Bechedaw again.",
    destructive: false,
  },
  suspend: {
    label: "Suspend",
    title: "Suspend this seller?",
    text: "Their listings are hidden and they cannot create new ones. They can still log in, buy, and ship paid orders.",
    destructive: true,
  },
  restore: {
    label: "End suspension",
    title: "End the suspension?",
    text: "Their listings are public again and they can sell as before.",
    destructive: false,
  },
  promote: {
    label: "Promote to seller",
    title: "Make this buyer a seller?",
    text: "They can create listings right away, without an application. An open application is approved.",
    destructive: false,
  },
}

export function AccountActions({
  account,
  size = "sm",
}: {
  account: Account & { isBanned: boolean | null }
  size?: "sm" | "default"
}) {
  const [action, setAction] = useState<Action | null>(null)
  const { mutate, isPending } = useAction(
    (chosen: Action) => {
      const users = `/admin/users/${account._id}`
      if (chosen === "promote") {
        return api(`${users}/promote`, { method: "PATCH" })
      }
      if (chosen === "ban" || chosen === "unban") {
        return api(`${users}/ban`, {
          method: "PATCH",
          body: { isBanned: chosen === "ban" },
        })
      }
      return api(`/admin/sellers/${account._id}/suspend`, {
        method: "PATCH",
        body: { isSuspended: chosen === "suspend" },
      })
    },
    {
      reload: [["accounts"], ["analytics"], ["applications"], ["listings"]],
      onDone: () => setAction(null),
    }
  )
  if (account.role === "admin") return null

  const actions: Action[] = [
    ...(account.role === "user" && !account.isBanned
      ? ["promote" as const]
      : []),
    ...(isApprovedSeller(account)
      ? [account.isSuspended ? ("restore" as const) : ("suspend" as const)]
      : []),
    account.isBanned ? "unban" : "ban",
  ]
  const text = action && texts[action]

  return (
    <>
      {actions.map((name) => (
        <Button
          key={name}
          size={size}
          variant={name === "ban" ? "destructive" : "outline"}
          aria-label={`${texts[name].label}: ${account.name}`}
          onClick={() => setAction(name)}
        >
          {texts[name].label}
        </Button>
      ))}
      <ConfirmDialog
        open={Boolean(action)}
        onOpenChange={() => setAction(null)}
        title={text?.title ?? ""}
        description={text ? `${account.name}. ${text.text}` : ""}
        confirmLabel={text?.label ?? ""}
        destructive={text?.destructive}
        isPending={isPending}
        onConfirm={() => action && mutate(action)}
      />
    </>
  )
}
