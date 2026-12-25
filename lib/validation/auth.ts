import { z } from "zod"

export const loginSchema = z.object({
  email: z.email("Enter a valid email address"),
  password: z.string().min(1, "Enter your password"),
})

const MB = 1024 * 1024
const optionalFile = z.instanceof(File).optional()

const documentFile = optionalFile
  .refine((file) => file, "Upload your NID or a business document")
  .refine(
    (file) =>
      !file ||
      ["image/jpeg", "image/png", "application/pdf"].includes(file.type),
    "Use a JPG, PNG or PDF file"
  )
  .refine(
    (file) => !file || file.size <= MB,
    "The document must be smaller than 1 MB"
  )

export const imageFile = optionalFile
  .refine(
    (file) =>
      !file || ["image/jpeg", "image/png", "image/webp"].includes(file.type),
    "Use a JPG, PNG or WebP image"
  )
  .refine(
    (file) => !file || file.size <= 4 * MB,
    "The image must be smaller than 4 MB"
  )

// The same limits as the API.
export const businessSchema = z.object({
  businessName: z
    .string()
    .trim()
    .min(2, "Business name must be at least 2 characters")
    .max(80, "Business name must be at most 80 characters"),
  businessDescription: z
    .string()
    .trim()
    .min(20, "Describe what you sell in at least 20 characters")
    .max(600, "Description must be at most 600 characters"),
  document: documentFile,
})

const accountSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, "Name must be at least 2 characters")
    .max(60, "Name must be at most 60 characters"),
  email: z.email("Enter a valid email address"),
  password: z
    .string()
    .min(6, "Use at least 6 characters")
    .regex(/[A-Z]/, "Add at least one uppercase letter")
    .regex(/[a-z]/, "Add at least one lowercase letter"),
  // Optional: it can be added later in profile settings.
  photo: imageFile,
})

export const registerSchema = z.discriminatedUnion("accountType", [
  accountSchema.extend({ accountType: z.literal("buy") }),
  accountSchema.extend({
    accountType: z.literal("sell"),
    ...businessSchema.shape,
  }),
])

export type LoginValues = z.infer<typeof loginSchema>
export type BusinessValues = z.infer<typeof businessSchema>
// Every field, because the form keeps business details while switching.
export type RegisterValues = z.infer<typeof accountSchema> &
  BusinessValues & { accountType: "buy" | "sell" }
