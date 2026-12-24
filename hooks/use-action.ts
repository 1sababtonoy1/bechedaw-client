"use client"

import {
  useMutation,
  useQueryClient,
  type QueryKey,
} from "@tanstack/react-query"
import { toast } from "sonner"

import { errorMessage } from "@/lib/api"

// A change on the server: shows the result as a toast and reloads what it
// touched. After an error the data is reloaded too, because it was probably
// out of date.
export function useAction<V = void>(
  request: (variables: V) => Promise<{ message?: string }>,
  { reload, onDone }: { reload: QueryKey[]; onDone?: () => void }
) {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: request,
    onSuccess: ({ message }) => {
      if (message) toast.success(message)
      onDone?.()
    },
    onError: (error) => toast.error(errorMessage(error)),
    onSettled: () =>
      Promise.all(
        reload.map((queryKey) => queryClient.invalidateQueries({ queryKey }))
      ),
  })
}
