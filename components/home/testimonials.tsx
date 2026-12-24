"use client"

import { useQuery } from "@tanstack/react-query"

import { Rating } from "@/components/shared/rating"
import { Section } from "@/components/shared/section"
import { UserAvatar } from "@/components/shared/user-avatar"
import { testimonialsQuery } from "@/lib/queries"

// Real reviews. The section stays away until there are some.
export function Testimonials() {
  const { data } = useQuery(testimonialsQuery)
  if (!data?.length) return null

  return (
    <Section
      title="What buyers say"
      description="Reviews from delivered orders."
      className="pt-0 sm:pt-0"
    >
      <ul className="grid grid-cols-1 gap-5 md:grid-cols-3">
        {data.slice(0, 3).map((review) => (
          <li key={review._id}>
            <figure className="flex h-full flex-col gap-4 rounded-xl border p-6">
              <Rating value={review.rating} />
              <blockquote className="flex-1 text-lg leading-relaxed">
                {review.comment}
              </blockquote>
              <figcaption className="flex items-center gap-3">
                <UserAvatar
                  name={review.reviewer?.name ?? "Former member"}
                  image={review.reviewer?.profileImage}
                />
                <span className="min-w-0">
                  <span className="block truncate font-semibold">
                    {review.reviewer?.name ?? "Former member"}
                  </span>
                  <span className="block truncate text-sm text-muted-foreground">
                    Bought {review.listing?.title}
                  </span>
                </span>
              </figcaption>
            </figure>
          </li>
        ))}
      </ul>
    </Section>
  )
}
