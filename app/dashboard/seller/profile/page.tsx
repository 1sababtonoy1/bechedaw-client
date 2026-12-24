import type { Metadata } from "next"
import { Profile } from "@/components/account/profile-form"
import { PageTitle } from "@/components/dashboard/page-title"
import { requireApprovedSeller } from "@/lib/session"

export const metadata: Metadata = { title: "Profile" }

export default async function ProfilePage() {
  await requireApprovedSeller("/dashboard/seller/profile")
  return (
    <>
      <PageTitle title="Profile" />
      <Profile />
    </>
  )
}
