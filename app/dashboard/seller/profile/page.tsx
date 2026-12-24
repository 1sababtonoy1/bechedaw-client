import { Profile } from "@/components/account/profile-form"
import { PageTitle } from "@/components/dashboard/page-title"
import { requireApprovedSeller } from "@/lib/session"

export default async function ProfilePage() {
  await requireApprovedSeller("/dashboard/seller/profile")
  return (
    <>
      <PageTitle title="Profile" />
      <Profile />
    </>
  )
}
