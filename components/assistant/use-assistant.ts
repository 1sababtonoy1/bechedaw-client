"use client"

import { useState } from "react"
import { useMutation } from "@tanstack/react-query"

import { api } from "@/lib/api"
import type { ListingCard } from "@/lib/types"

export type ChatMessage = {
  id: number
  role: "user" | "assistant"
  content: string
  listings?: ListingCard[]
}

export function useAssistant() {
  const [messages, setMessages] = useState<ChatMessage[]>([])

  const { mutate, error, isPending, reset } = useMutation({
    mutationFn: async (history: ChatMessage[]) => {
      const { data } = await api<{ reply: string; listings: ListingCard[] }>(
        "/assistant/chat",
        {
          method: "POST",
          body: {
            messages: history.slice(-10).map(({ role, content }) => ({
              role,
              content: content.slice(0, 1000),
            })),
          },
        }
      )
      return data
    },
    onSuccess: ({ reply, listings }) =>
      setMessages((current) => [
        ...current,
        {
          id: current.length,
          role: "assistant",
          content: reply,
          listings,
        },
      ]),
  })

  function send(text: string) {
    const content = text.trim()
    if (!content || isPending) return
    // After an error the last question is still unanswered. A new one
    // replaces it, because the API expects questions and answers in turn.
    const answered =
      messages.at(-1)?.role === "user" ? messages.slice(0, -1) : messages
    const history: ChatMessage[] = [
      ...answered,
      { id: answered.length, role: "user", content },
    ]
    setMessages(history)
    mutate(history)
  }

  return {
    messages,
    error,
    isPending,
    send,
    retry: () => mutate(messages),
    clear: () => {
      reset()
      setMessages([])
    },
  }
}
