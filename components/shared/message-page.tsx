import { HangingTag } from "@/components/brand/hanging-tag"

// Used for 404, unauthorized and error pages.
export function MessagePage({
  tag,
  title,
  description,
  children,
}: {
  tag: string
  title: string
  description: string
  children: React.ReactNode
}) {
  return (
    <div className="mx-auto grid w-full max-w-5xl flex-1 items-center gap-8 px-4 pb-16 sm:px-6 md:grid-cols-[auto_1fr] md:gap-16">
      <div className="self-start">
        <HangingTag>
          <p className="text-6xl leading-none font-extrabold font-stretch-90% tabular-nums">
            {tag}
          </p>
        </HangingTag>
      </div>
      <div className="space-y-4">
        <h1 className="text-4xl leading-tight font-extrabold font-stretch-115%">
          {title}
        </h1>
        <p className="max-w-prose text-lg text-muted-foreground">
          {description}
        </p>
        <div className="flex flex-wrap gap-3 pt-2">{children}</div>
      </div>
    </div>
  )
}
