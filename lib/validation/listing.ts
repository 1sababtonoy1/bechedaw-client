import { z } from "zod"

import { conditions } from "@/lib/types"

export const MAX_IMAGES = 6
const MIN_PRICE = 100
const MAX_PRICE = 999_999

// The same limits as the API.
export const listingSchema = z.object({
  title: z
    .string()
    .trim()
    .min(5, "Title must be at least 5 characters")
    .max(100, "Title must be at most 100 characters"),
  description: z
    .string()
    .trim()
    .min(20, "Describe the item in at least 20 characters")
    .max(3000, "Description must be at most 3,000 characters"),
  categoryId: z.string().min(1, "Choose a category"),
  condition: z.enum(conditions, "Choose a condition"),
  price: z
    .number("Enter a price")
    .int("Use whole taka, without a decimal point")
    .min(MIN_PRICE, "The lowest price is ৳100")
    .max(MAX_PRICE, "The highest price is ৳9,99,999"),
  location: z
    .string()
    .trim()
    .min(3, "Enter the area and city")
    .max(80, "Location must be at most 80 characters"),
  images: z
    .array(z.string())
    .min(1, "Add at least one photo")
    .max(MAX_IMAGES, `Add at most ${MAX_IMAGES} photos`),
})

export type ListingValues = z.infer<typeof listingSchema>
