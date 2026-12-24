import { keepPreviousData, queryOptions } from "@tanstack/react-query"

import { api, type PageMeta } from "@/lib/api"
import type {
  Category,
  ListingCard,
  ListingDetails,
  Order,
  SellerReview,
} from "@/lib/types"

const isPublic = { auth: false } as const

export const featuredQuery = queryOptions({
  queryKey: ["listings", "featured"],
  queryFn: async () =>
    (await api<ListingCard[]>("/listings/featured", isPublic)).data,
})

export type ListingFilters = {
  search?: string
  category?: string
  minPrice?: string
  maxPrice?: string
  condition?: string
  location?: string
  sort?: string
  page?: string
  seller?: string
  limit?: string
}

export const listingsQuery = (filters: ListingFilters) =>
  queryOptions({
    queryKey: ["listings", "browse", filters],
    queryFn: ({ signal }) =>
      api<ListingCard[], PageMeta>("/listings", {
        ...isPublic,
        query: filters,
        signal,
      }),
    // Keeps the old page on screen while the next one loads.
    placeholderData: keepPreviousData,
  })

export const listingQuery = (id: string) =>
  queryOptions({
    queryKey: ["listings", "details", id],
    queryFn: async () =>
      (await api<ListingDetails>(`/listings/${id}`, isPublic)).data,
  })

export const categoriesQuery = queryOptions({
  queryKey: ["categories"],
  queryFn: async () => (await api<Category[]>("/categories", isPublic)).data,
  staleTime: 5 * 60_000,
})

export const testimonialsQuery = queryOptions({
  queryKey: ["reviews", "testimonials"],
  queryFn: async () =>
    (await api<SellerReview[]>("/reviews/testimonials", isPublic)).data,
})

export const sellerReviewsQuery = (sellerId: string) =>
  queryOptions({
    queryKey: ["reviews", "seller", sellerId],
    queryFn: () =>
      api<SellerReview[], PageMeta>(`/reviews/seller/${sellerId}`, {
        ...isPublic,
        query: { limit: 4 },
      }),
  })

export const orderQuery = (id: string) =>
  queryOptions({
    queryKey: ["orders", id],
    queryFn: async () => (await api<Order>(`/orders/${id}`)).data,
  })
