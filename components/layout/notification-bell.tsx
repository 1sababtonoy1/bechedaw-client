"use client"

import { useState } from "react"
import Link from "next/link"
import { useQuery, useQueryClient } from "@tanstack/react-query"
import { BellIcon } from "lucide-react"

import { Button } from "@/components/ui/button"
import {
  Popover,
  PopoverContent,
  PopoverTitle,
  PopoverTrigger,
} from "@/components/ui/popover"
import { useAction } from "@/hooks/use-action"
import { api, type PageMeta } from "@/lib/api"
import { useSession } from "@/lib/auth-client"
import { formatDateTime } from "@/lib/format"
import { cn } from "@/lib/utils"

type Notification = {
  _id: string
  title: string
  message: string
  link: string | null
  isRead: boolean
  createdAt: string
}

const key = ["notifications"]

export function NotificationBell() {
  const { data: session } = useSession()
  const queryClient = useQueryClient()
  const [isOpen, setIsOpen] = useState(false)
  const { data } = useQuery({
    queryKey: key,
    queryFn: () =>
      api<Notification[], PageMeta & { unread: number }>("/notifications", {
        query: { limit: 12 },
      }),
    enabled: Boolean(session),
    refetchInterval: 60_000,
  })
  const readAll = useAction(
    () => api("/notifications/read-all", { method: "PATCH" }),
    { reload: [key] }
  )
  if (!session) return null

  const unread = data?.meta.unread ?? 0

  function open(notification: Notification) {
    setIsOpen(false)
    if (notification.isRead) return
    // Reading is a side effect of following the link, so a failure is silent.
    api(`/notifications/${notification._id}/read`, { method: "PATCH" })
      .then(() => queryClient.invalidateQueries({ queryKey: key }))
      .catch(() => undefined)
  }

  return (
    <Popover open={isOpen} onOpenChange={setIsOpen}>
      <PopoverTrigger
        render={
          <Button
            variant="ghost"
            size="icon"
            aria-label={
              unread ? `Notifications, ${unread} unread` : "Notifications"
            }
            className="relative"
          />
        }
      >
        <BellIcon className="size-5" />
        {unread > 0 && (
          <span
            aria-hidden
            className="absolute top-0.5 right-0.5 flex h-4.5 min-w-4.5 items-center justify-center rounded-full bg-primary px-1 text-xs font-bold text-primary-foreground tabular-nums"
          >
            {unread > 9 ? "9+" : unread}
          </span>
        )}
      </PopoverTrigger>
      <PopoverContent
        align="end"
        className="w-88 max-w-[calc(100vw-2rem)] gap-0 p-0"
      >
        <div className="flex items-center justify-between gap-2 border-b px-4 py-2.5">
          <PopoverTitle className="text-base font-bold">
            Notifications
          </PopoverTitle>
          {unread > 0 && (
            <Button
              variant="ghost"
              size="sm"
              disabled={readAll.isPending}
              onClick={() => readAll.mutate()}
            >
              Mark all as read
            </Button>
          )}
        </div>
        {data?.data.length ? (
          <ul className="max-h-96 divide-y overflow-y-auto">
            {data.data.map((notification) => (
              <li key={notification._id}>
                <Link
                  href={notification.link ?? "/dashboard"}
                  onClick={() => open(notification)}
                  className={cn(
                    "block space-y-0.5 px-4 py-3 outline-none hover:bg-muted focus-visible:bg-muted",
                    !notification.isRead && "border-l-3 border-l-primary"
                  )}
                >
                  <span className="flex justify-between gap-3">
                    <span className="font-semibold">{notification.title}</span>
                    <time
                      dateTime={notification.createdAt}
                      className="shrink-0 text-xs text-muted-foreground"
                    >
                      {formatDateTime(notification.createdAt)}
                    </time>
                  </span>
                  <span className="block text-sm text-muted-foreground">
                    {notification.message}
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        ) : (
          <p className="px-4 py-10 text-center text-muted-foreground">
            Nothing yet. News about your orders and listings appears here.
          </p>
        )}
      </PopoverContent>
    </Popover>
  )
}
