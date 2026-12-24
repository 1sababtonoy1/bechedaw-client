import type { Metadata } from "next"
import { Profile } from "@/components/account/profile-form"
import { PageTitle } from "@/components/dashboard/page-title"
import { requireArea } from "@/lib/session"

export const metadata: Metadata = { title: "Profile" }

export default async function ProfilePage() {
  await requireArea("user", "/dashboard/user/profile")
  return (
    <>
      <PageTitle title="Profile" />
      <Profile />
    </>
  )
}
