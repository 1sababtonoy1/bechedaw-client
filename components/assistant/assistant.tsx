"use client"

import { useEffect, useRef, useState } from "react"
import Image from "next/image"
import Link from "next/link"
import { usePathname } from "next/navigation"
import { MessageCircleIcon, RotateCcwIcon, SendIcon, XIcon } from "lucide-react"
import { AnimatePresence, motion } from "motion/react"

import { LogoMark } from "@/components/brand/logo"
import { PriceTag } from "@/components/brand/price-tag"
import {
  useAssistant,
  type ChatMessage,
} from "@/components/assistant/use-assistant"
import { Button, buttonVariants } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { ApiError, errorMessage } from "@/lib/api"
import type { ListingCard } from "@/lib/types"
import { cn } from "@/lib/utils"

const suggestions = [
  "I need a used iPhone under 30,000 BDT in Dhaka",
  "What does “refurbished” mean?",
  "১০০০ টাকার নিচে কী আছে?",
]

function MiniListing({
  listing,
  onOpen,
}: {
  listing: ListingCard
  onOpen: () => void
}) {
  return (
    <Link
      href={`/listings/${listing._id}`}
      onClick={onOpen}
      className="flex gap-3 rounded-lg border bg-card p-2 outline-none hover:border-foreground focus-visible:ring-3 focus-visible:ring-ring/50"
    >
      <span className="relative aspect-4/3 w-24 shrink-0 overflow-hidden rounded-md bg-muted">
        <Image
          src={listing.image}
          alt=""
          fill
          sizes="96px"
          className="object-cover"
        />
      </span>
      <span className="min-w-0 space-y-1">
        <span className="line-clamp-1 font-semibold">{listing.title}</span>
        <PriceTag price={listing.price} className="text-base" />
        <span className="block truncate text-sm text-muted-foreground">
          {listing.location}
        </span>
      </span>
    </Link>
  )
}

function Message({
  message,
  onOpenListing,
}: {
  message: ChatMessage
  onOpenListing: () => void
}) {
  const isUser = message.role === "user"
  return (
    <motion.li
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      className={cn("space-y-2", isUser && "flex justify-end")}
    >
      <p
        className={cn(
          "w-fit max-w-[88%] rounded-xl px-3.5 py-2.5 whitespace-pre-line",
          isUser
            ? "rounded-br-sm bg-primary text-primary-foreground"
            : "rounded-bl-sm bg-muted"
        )}
      >
        <span className="sr-only">{isUser ? "You: " : "Assistant: "}</span>
        {message.content}
      </p>
      {message.listings?.map((listing) => (
        <MiniListing
          key={listing._id}
          listing={listing}
          onOpen={onOpenListing}
        />
      ))}
    </motion.li>
  )
}

function Thinking() {
  return (
    <li
      role="status"
      aria-label="Bechedaw Assistant is writing"
      className="flex w-fit gap-1.5 rounded-xl rounded-bl-sm bg-muted px-4 py-4"
    >
      {[0, 1, 2].map((dot) => (
        <motion.span
          key={dot}
          className="size-2 rounded-full bg-muted-foreground"
          animate={{ opacity: [0.3, 1, 0.3] }}
          transition={{ duration: 1.2, repeat: Infinity, delay: dot * 0.2 }}
        />
      ))}
    </li>
  )
}

function ChatError({
  error,
  onRetry,
}: {
  error: unknown
  onRetry: () => void
}) {
  const pathname = usePathname()
  const needsLogin = error instanceof ApiError && error.status === 401
  return (
    <li
      role="alert"
      className="space-y-3 rounded-xl border border-destructive/40 p-3.5"
    >
      <p>
        {needsLogin
          ? "Log in to talk to Bechedaw Assistant."
          : errorMessage(error)}
      </p>
      {needsLogin ? (
        <Link
          href={`/login?next=${encodeURIComponent(pathname)}`}
          className={buttonVariants({ size: "sm" })}
        >
          Log in
        </Link>
      ) : (
        <Button size="sm" onClick={onRetry}>
          Try again
        </Button>
      )}
    </li>
  )
}

export function Assistant() {
  const [isOpen, setIsOpen] = useState(false)
  const [draft, setDraft] = useState("")
  const { messages, error, isPending, send, retry, clear } = useAssistant()
  const input = useRef<HTMLInputElement>(null)
  const launcher = useRef<HTMLButtonElement>(null)
  const end = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (isOpen) input.current?.focus()
  }, [isOpen])
  useEffect(() => {
    end.current?.scrollIntoView({ block: "end" })
  }, [messages, isPending, error, isOpen])

  function close() {
    setIsOpen(false)
    launcher.current?.focus()
  }

  // On a phone the panel covers the page, so it makes way for the listing.
  function handleOpenListing() {
    if (window.matchMedia("(max-width: 639px)").matches) setIsOpen(false)
  }

  return (
    <>
      <Button
        ref={launcher}
        size="lg"
        aria-expanded={isOpen}
        onClick={() => setIsOpen(!isOpen)}
        className="fixed right-4 bottom-4 z-40 rounded-full shadow-lg ring-2 ring-background max-sm:size-14 max-sm:p-0 sm:right-6 sm:bottom-6"
      >
        <MessageCircleIcon className="size-5" />
        <span className="max-sm:sr-only">Ask Bechedaw</span>
      </Button>

      <AnimatePresence>
        {isOpen && (
          <motion.section
            role="dialog"
            aria-label="Bechedaw Assistant"
            onKeyDown={(event) => event.key === "Escape" && close()}
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 24 }}
            transition={{ duration: 0.18 }}
            className="fixed inset-0 z-50 flex flex-col bg-background sm:inset-auto sm:right-6 sm:bottom-6 sm:h-[min(40rem,calc(100svh-3rem))] sm:w-104 sm:overflow-hidden sm:rounded-xl sm:border sm:shadow-xl"
          >
            <header className="on-ink flex items-center gap-3 bg-ink px-4 py-3 text-ink-foreground">
              <LogoMark className="h-7 text-brand" />
              <h2 className="mr-auto text-lg font-bold">Bechedaw Assistant</h2>
              {messages.length > 0 && (
                <Button
                  variant="ghost"
                  size="icon"
                  aria-label="Start a new chat"
                  onClick={clear}
                  className="hover:bg-white/15 hover:text-white"
                >
                  <RotateCcwIcon />
                </Button>
              )}
              <Button
                variant="ghost"
                size="icon"
                aria-label="Close the assistant"
                onClick={close}
                className="hover:bg-white/15 hover:text-white"
              >
                <XIcon />
              </Button>
            </header>

            <div className="flex-1 overflow-y-auto overscroll-contain p-4">
              {messages.length === 0 ? (
                <div className="space-y-4">
                  <p className="text-lg">
                    Tell me what you need, your budget and your city. I look
                    through what is on sale right now.
                  </p>
                  <ul className="space-y-2">
                    {suggestions.map((suggestion) => (
                      <li key={suggestion}>
                        <Button
                          variant="outline"
                          className="h-auto w-full justify-start py-2.5 text-left font-medium whitespace-normal"
                          onClick={() => send(suggestion)}
                        >
                          {suggestion}
                        </Button>
                      </li>
                    ))}
                  </ul>
                </div>
              ) : (
                <ol aria-live="polite" className="space-y-4">
                  {messages.map((message) => (
                    <Message
                      key={message.id}
                      message={message}
                      onOpenListing={handleOpenListing}
                    />
                  ))}
                  {isPending && <Thinking />}
                  {error && !isPending && (
                    <ChatError error={error} onRetry={retry} />
                  )}
                </ol>
              )}
              <div ref={end} />
            </div>

            <form
              className="flex gap-2 border-t p-3"
              onSubmit={(event) => {
                event.preventDefault()
                if (!draft.trim() || isPending) return
                send(draft)
                setDraft("")
              }}
            >
              <Input
                ref={input}
                value={draft}
                maxLength={1000}
                aria-label="Message"
                placeholder="A desk under 8,000 taka…"
                onChange={(event) => setDraft(event.target.value)}
              />
              <Button
                type="submit"
                size="icon"
                aria-label="Send"
                disabled={isPending || !draft.trim()}
              >
                <SendIcon />
              </Button>
            </form>
          </motion.section>
        )}
      </AnimatePresence>
    </>
  )
}
