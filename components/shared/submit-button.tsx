import { Button } from "@/components/ui/button"
import { Spinner } from "@/components/ui/spinner"

// Keeps its label while working, so the button never changes size or meaning.
export function SubmitButton({
  isPending,
  children,
  disabled,
  ...props
}: React.ComponentProps<typeof Button> & { isPending: boolean }) {
  return (
    <Button
      type="submit"
      disabled={isPending || disabled}
      aria-busy={isPending}
      {...props}
    >
      {isPending && <Spinner />}
      {children}
    </Button>
  )
}
