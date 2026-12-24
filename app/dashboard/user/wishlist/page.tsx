import { Wishlist } from "@/components/account/wishlist"
import { PageTitle } from "@/components/dashboard/page-title"
import { requireArea } from "@/lib/session"

export default async function WishlistPage() {
  await requireArea("user", "/dashboard/user/wishlist")
  return (
    <>
      <PageTitle
        title="Wishlist"
        description="You get a notification when the price of a saved item drops."
      />
      <Wishlist />
    </>
  )
}
