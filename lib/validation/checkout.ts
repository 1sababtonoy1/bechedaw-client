import { z } from "zod"

export const phoneSchema = z
  .string()
  .trim()
  .regex(
    /^(\+?880|0)1[3-9]\d{8}$/,
    "Enter a Bangladeshi mobile number, such as 01712345678"
  )

// The same limits as the API.
export const shippingSchema = z.object({
  fullName: z
    .string()
    .trim()
    .min(2, "Enter the name of the person who receives the parcel")
    .max(60, "Name must be at most 60 characters"),
  phone: phoneSchema,
  address: z
    .string()
    .trim()
    .min(5, "Enter the house, road and area")
    .max(200, "Address must be at most 200 characters"),
  city: z
    .string()
    .trim()
    .min(2, "Enter the city or district")
    .max(60, "City must be at most 60 characters"),
  note: z.string().trim().max(300, "Note must be at most 300 characters"),
})

export type ShippingValues = z.infer<typeof shippingSchema>
