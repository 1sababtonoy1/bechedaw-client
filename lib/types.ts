import type { Role, SellerStatus } from "@/lib/roles"

export const conditions = ["new", "like-new", "used", "refurbished"] as const
export type Condition = (typeof conditions)[number]
export type ListingStatus =
  "pending" | "approved" | "rejected" | "sold" | "active"
export type OrderStatus =
  "pending" | "confirmed" | "shipped" | "delivered" | "cancelled" | "refunded"
export type PaymentStatus = "unpaid" | "paid" | "failed" | "refunded"

export type Category = {
  _id: string
  name: string
  description: string
  image: string
  isActive: boolean
  listingCount?: number
}

export type Person = {
  _id: string
  name: string
  businessName?: string | null
  email?: string
  phone?: string | null
  profileImage?: string | null
}

export type ListingCard = {
  _id: string
  title: string
  shortDescription: string
  image: string
  price: number
  condition: Condition
  location: string
  status: ListingStatus
  isFeatured: boolean
  isReserved: boolean
  views: number
  createdAt: string
  category: Pick<Category, "_id" | "name">
  seller: Person
}

export type ListingDetails = Omit<
  ListingCard,
  "image" | "shortDescription" | "seller"
> & {
  description: string
  images: string[]
  sellerId: string
  seller: Person & {
    memberSince: string
    rating: number | null
    reviewCount: number
  }
}

export type SellerReview = {
  _id: string
  rating: number
  comment: string
  createdAt: string
  reviewer?: Person
  listing?: { title: string; image?: string }
}

export type ShippingAddress = {
  fullName: string
  phone: string
  address: string
  city: string
  note?: string
}

export type Order = {
  _id: string
  buyerId: string
  sellerId: string
  listingId: string
  listing: {
    title: string
    image: string
    condition: Condition
    location: string
  }
  amount: number
  status: OrderStatus
  paymentStatus: PaymentStatus
  shippingAddress: ShippingAddress
  refund: {
    status: "requested" | "processing" | "approved" | "rejected"
    reason: string
    requestedAt: string
    resolvedAt: string | null
    adminNote: string
  } | null
  timeline?: { status: OrderStatus; at: string; by?: string }[]
  deliveredAt: string | null
  isReviewed?: boolean
  createdAt: string
  buyer?: Person
  seller?: Person
  review: { rating: number; comment: string; createdAt: string } | null
  payment?: {
    transactionId: string
    amount: number
    method: string
    status: string
    createdAt: string
    paidAt?: string
  } | null
}

export type Account = {
  _id: string
  name: string
  email: string
  profileImage: string | null
  phone: string | null
  address: string | null
  role: Role
  sellerStatus: SellerStatus | null
  businessName: string | null
  businessDescription: string | null
  isSuspended: boolean | null
  createdAt: string
  wishlist: string[]
}
