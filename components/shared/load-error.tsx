import { CloudOffIcon } from "lucide-react"

import { EmptyState } from "@/components/shared/empty-state"
import { Button } from "@/components/ui/button"
import { errorMessage } from "@/lib/api"

export function LoadError({
  title,
  error,
  onRetry,
}: {
  title: string
  error: unknown
  onRetry: () => void
}) {
  return (
    <EmptyState
      icon={CloudOffIcon}
      title={title}
      description={errorMessage(error)}
    >
      <Button onClick={onRetry}>Try again</Button>
    </EmptyState>
  )
}
