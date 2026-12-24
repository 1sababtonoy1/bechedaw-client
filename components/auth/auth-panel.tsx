import { HangingTag } from "@/components/brand/hanging-tag"

// The form sits beside a tag that says what the account is for.
export function AuthPanel({
  title,
  description,
  tag,
  children,
}: {
  title: string
  description: string
  tag: React.ReactNode
  children: React.ReactNode
}) {
  return (
    <div className="grid flex-1 lg:grid-cols-[1fr_minmax(24rem,38%)]">
      <div className="mx-auto w-full max-w-xl px-4 py-12 sm:px-6 lg:py-16">
        <h1 className="text-4xl leading-tight font-extrabold font-stretch-115%">
          {title}
        </h1>
        <p className="mt-2 mb-8 text-lg text-muted-foreground">{description}</p>
        {children}
      </div>
      <aside className="hidden justify-center overflow-hidden bg-ink lg:flex">
        <HangingTag className="w-72">{tag}</HangingTag>
      </aside>
    </div>
  )
}
