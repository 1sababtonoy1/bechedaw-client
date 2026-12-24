import { api } from "@/lib/api"
import type { SellerStatus } from "@/lib/roles"
import type { BusinessValues } from "@/lib/validation/auth"

export type SellerApplication = {
  _id: string
  businessName: string
  businessDescription: string
  status: SellerStatus
  rejectionReason: string | null
  createdAt: string
  reviewedAt: string | null
}

export const applicationKey = ["seller-application"]

export async function getMyApplication() {
  const { data } = await api<SellerApplication | null>(
    "/seller-applications/me"
  )
  return data
}

export async function sendApplication({
  businessName,
  businessDescription,
  document,
}: BusinessValues) {
  const form = new FormData()
  form.set("businessName", businessName)
  form.set("businessDescription", businessDescription)
  if (document) form.set("document", document)
  return api<SellerApplication>("/seller-applications", {
    method: "POST",
    body: form,
  })
}
