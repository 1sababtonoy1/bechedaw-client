import Image from "next/image"
import Link from "next/link"

export function ListingTitle({
  title,
  image,
  detail,
  href,
}: {
  title: string
  image: string
  detail?: React.ReactNode
  href?: string
}) {
  return (
    <span className="flex items-center gap-3">
      <span className="relative aspect-4/3 w-14 shrink-0 overflow-hidden rounded-md bg-muted">
        <Image src={image} alt="" fill sizes="56px" className="object-cover" />
      </span>
      <span className="min-w-0">
        {href ? (
          <Link
            href={href}
            className="line-clamp-1 font-semibold hover:underline"
          >
            {title}
          </Link>
        ) : (
          <span className="line-clamp-1 font-semibold">{title}</span>
        )}
        {detail && (
          <span className="block text-sm text-muted-foreground">{detail}</span>
        )}
      </span>
    </span>
  )
}
