import { cn } from "@/lib/utils"

export function Section({
  title,
  description,
  action,
  className,
  children,
}: {
  title: string
  description?: string
  action?: React.ReactNode
  className?: string
  children: React.ReactNode
}) {
  return (
    <section
      className={cn(
        "mx-auto w-full max-w-7xl px-4 py-14 sm:px-6 sm:py-20",
        className
      )}
    >
      <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
        <div className="space-y-2">
          <h2 className="text-3xl leading-tight font-extrabold font-stretch-115% sm:text-4xl">
            {title}
          </h2>
          {description && (
            <p className="max-w-2xl text-lg text-muted-foreground">
              {description}
            </p>
          )}
        </div>
        {action}
      </div>
      {children}
    </section>
  )
}
