"use client"

import Link from "next/link"
import { zodResolver } from "@hookform/resolvers/zod"
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import { LockKeyholeIcon, PackageXIcon } from "lucide-react"
import { useForm } from "react-hook-form"

import { OrderSummary } from "@/components/orders/order-summary"
import { EmptyState } from "@/components/shared/empty-state"
import { FormField } from "@/components/shared/form-field"
import { LoadError } from "@/components/shared/load-error"
import { SubmitButton } from "@/components/shared/submit-button"
import { buttonVariants } from "@/components/ui/button"
import { FieldError, FieldGroup } from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { Skeleton } from "@/components/ui/skeleton"
import { Textarea } from "@/components/ui/textarea"
import { useAccount } from "@/hooks/use-account"
import { api, ApiError, errorMessage } from "@/lib/api"
import { formatPrice } from "@/lib/format"
import { listingQuery } from "@/lib/queries"
import type { ListingDetails } from "@/lib/types"
import { shippingSchema, type ShippingValues } from "@/lib/validation/checkout"

function ShippingForm({
  listing,
  defaults,
}: {
  listing: ListingDetails
  defaults: ShippingValues
}) {
  const queryClient = useQueryClient()
  const { register, handleSubmit, formState } = useForm<ShippingValues>({
    resolver: zodResolver(shippingSchema),
    defaultValues: defaults,
  })
  const { errors } = formState
  // Only the item and the address are sent. The API reads the price itself.
  const { mutate, error, isPending, isSuccess } = useMutation({
    mutationFn: (shippingAddress: ShippingValues) =>
      api<{ orderId: string; url: string }>("/orders/checkout", {
        method: "POST",
        body: { listingId: listing._id, shippingAddress },
      }),
    onSuccess: ({ data }) => {
      window.location.assign(data.url)
    },
    // Someone else may have bought it in the meantime.
    onError: () => queryClient.invalidateQueries({ queryKey: ["listings"] }),
  })

  return (
    <form
      noValidate
      onSubmit={handleSubmit((values) => mutate(values))}
      className="grid grid-cols-1 items-start gap-8 lg:grid-cols-[1.5fr_1fr] lg:gap-12"
    >
      <FieldGroup>
        <h2 className="text-2xl font-extrabold">Where should it go?</h2>
        <div className="grid gap-5 sm:grid-cols-2">
          <FormField
            id="fullName"
            label="Full name"
            error={errors.fullName?.message}
          >
            {(field) => (
              <Input autoComplete="name" {...field} {...register("fullName")} />
            )}
          </FormField>
          <FormField
            id="phone"
            label="Mobile number"
            error={errors.phone?.message}
          >
            {(field) => (
              <Input
                type="tel"
                autoComplete="tel"
                placeholder="01712345678"
                {...field}
                {...register("phone")}
              />
            )}
          </FormField>
        </div>
        <FormField
          id="address"
          label="Address"
          hint="House, road and area"
          error={errors.address?.message}
        >
          {(field) => (
            <Input
              autoComplete="street-address"
              {...field}
              {...register("address")}
            />
          )}
        </FormField>
        <FormField
          id="city"
          label="City or district"
          error={errors.city?.message}
        >
          {(field) => (
            <Input
              autoComplete="address-level2"
              {...field}
              {...register("city")}
            />
          )}
        </FormField>
        <FormField
          id="note"
          label="Note for the seller (optional)"
          error={errors.note?.message}
        >
          {(field) => <Textarea {...field} {...register("note")} />}
        </FormField>
      </FieldGroup>

      <div className="space-y-4 lg:sticky lg:top-32">
        <h2 className="text-2xl font-extrabold">Your order</h2>
        <OrderSummary
          title={listing.title}
          image={listing.images[0]}
          condition={listing.condition}
          seller={listing.seller.businessName || listing.seller.name}
          amount={listing.price}
        />
        {error && (
          <FieldError className="rounded-lg bg-destructive/10 px-3 py-2.5">
            {errorMessage(error)}
          </FieldError>
        )}
        <SubmitButton
          size="lg"
          className="w-full"
          isPending={isPending || isSuccess}
        >
          Pay {formatPrice(listing.price)}
        </SubmitButton>
        <p className="flex items-start gap-2 text-sm text-muted-foreground">
          <LockKeyholeIcon aria-hidden className="mt-0.5 size-4 shrink-0" />
          You pay on Stripe&apos;s secure page. We hold the item for you for
          about 30 minutes while you pay.
        </p>
      </div>
    </form>
  )
}

export function Checkout({ listingId }: { listingId: string }) {
  const listing = useQuery(listingQuery(listingId))
  const account = useAccount()

  if (listing.error || account.error) {
    const error = listing.error ?? account.error
    if (error instanceof ApiError && error.status === 404) {
      return <Unavailable />
    }
    return (
      <LoadError
        title="Checkout did not load"
        error={error}
        onRetry={() => {
          listing.refetch()
          account.refetch()
        }}
      />
    )
  }
  if (!listing.data || !account.data) {
    return (
      <div
        role="status"
        aria-label="Loading checkout"
        className="grid gap-8 lg:grid-cols-[1.5fr_1fr] lg:gap-12"
      >
        <Skeleton className="h-96 rounded-xl" />
        <Skeleton className="h-64 rounded-xl" />
      </div>
    )
  }
  if (listing.data.status !== "active") return <Unavailable />
  if (listing.data.sellerId === account.data._id) {
    return (
      <EmptyState
        icon={PackageXIcon}
        title="This is your own listing"
        description="You cannot buy an item you are selling."
      >
        <Link href="/listings" className={buttonVariants()}>
          Browse listings
        </Link>
      </EmptyState>
    )
  }

  const { name, phone, address } = account.data
  return (
    <ShippingForm
      listing={listing.data}
      defaults={{
        fullName: name,
        phone: phone ?? "",
        address: address ?? "",
        city: "",
        note: "",
      }}
    />
  )
}

function Unavailable() {
  return (
    <EmptyState
      icon={PackageXIcon}
      title="This item is no longer available"
      description="It was sold, paused or removed. You were not charged."
    >
      <Link href="/listings" className={buttonVariants()}>
        Browse listings
      </Link>
    </EmptyState>
  )
}
