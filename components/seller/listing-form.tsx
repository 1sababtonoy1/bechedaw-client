"use client"

import { useState } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { zodResolver } from "@hookform/resolvers/zod"
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import { LockIcon } from "lucide-react"
import { Controller, useForm, useWatch } from "react-hook-form"
import { toast } from "sonner"

import { Panel } from "@/components/dashboard/panel"
import { ImageUploader } from "@/components/seller/image-uploader"
import { EmptyState } from "@/components/shared/empty-state"
import { FormField } from "@/components/shared/form-field"
import { LoadError } from "@/components/shared/load-error"
import { NativeSelect } from "@/components/shared/native-select"
import { SubmitButton } from "@/components/shared/submit-button"
import { buttonVariants } from "@/components/ui/button"
import { FieldError, FieldGroup } from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { Skeleton } from "@/components/ui/skeleton"
import { Textarea } from "@/components/ui/textarea"
import { api, errorMessage } from "@/lib/api"
import { conditionInfo } from "@/lib/conditions"
import { categoriesQuery } from "@/lib/queries"
import { conditions, type ListingStatus } from "@/lib/types"
import { listingSchema, type ListingValues } from "@/lib/validation/listing"

export type OwnListing = ListingValues & {
  _id: string
  status: ListingStatus
  rejectionReason: string | null
}

const listingsPath = "/dashboard/seller/listings"

export function ListingForm({ listing }: { listing?: OwnListing }) {
  const router = useRouter()
  const queryClient = useQueryClient()
  const { data: categories } = useQuery(categoriesQuery)
  const [isUploading, setIsUploading] = useState(false)
  const { register, control, handleSubmit, formState } = useForm<ListingValues>(
    {
      resolver: zodResolver(listingSchema),
      defaultValues: {
        title: listing?.title ?? "",
        description: listing?.description ?? "",
        categoryId: listing?.categoryId ?? "",
        condition: listing?.condition,
        price: listing?.price,
        location: listing?.location ?? "",
        images: listing?.images ?? [],
      },
    }
  )
  const { errors, isDirty } = formState
  const condition = useWatch({ control, name: "condition" })

  const { mutate, error, isPending, isSuccess } = useMutation({
    mutationFn: (values: ListingValues) =>
      listing
        ? api(`/seller/listings/${listing._id}`, {
            method: "PATCH",
            body: values,
          })
        : api("/seller/listings", { method: "POST", body: values }),
    onSuccess: async ({ message }) => {
      toast.success(message)
      await Promise.all(
        [["listings"], ["own-listings"], ["analytics"]].map((queryKey) =>
          queryClient.invalidateQueries({ queryKey })
        )
      )
      router.push(listingsPath)
    },
  })

  return (
    <form
      noValidate
      onSubmit={handleSubmit((values) => mutate(values))}
      className="grid items-start gap-5 xl:grid-cols-[1.4fr_1fr]"
    >
      <Panel title="Details">
        <FieldGroup>
          <FormField
            id="title"
            label="Title"
            hint="Brand, model, size or colour. Buyers search for these words."
            error={errors.title?.message}
          >
            {(field) => (
              <Input
                maxLength={100}
                placeholder="iPhone X 64GB, silver"
                {...field}
                {...register("title")}
              />
            )}
          </FormField>
          <FormField
            id="description"
            label="Description"
            hint="Say how old it is, what works, and what does not."
            error={errors.description?.message}
          >
            {(field) => (
              <Textarea
                className="min-h-36"
                {...field}
                {...register("description")}
              />
            )}
          </FormField>
          <div className="grid gap-5 sm:grid-cols-2">
            <FormField
              id="categoryId"
              label="Category"
              error={errors.categoryId?.message}
            >
              {(field) => (
                <NativeSelect
                  // Waits for the options, so the saved one can be selected.
                  key={categories ? "ready" : "loading"}
                  {...field}
                  {...register("categoryId")}
                >
                  <option value="">Choose a category</option>
                  {categories?.map(({ _id, name }) => (
                    <option key={_id} value={_id}>
                      {name}
                    </option>
                  ))}
                </NativeSelect>
              )}
            </FormField>
            <FormField
              id="condition"
              label="Condition"
              hint={condition && conditionInfo[condition]?.meaning}
              error={errors.condition?.message}
            >
              {(field) => (
                <NativeSelect {...field} {...register("condition")}>
                  <option value="">Choose a condition</option>
                  {conditions.map((value) => (
                    <option key={value} value={value}>
                      {conditionInfo[value].label}
                    </option>
                  ))}
                </NativeSelect>
              )}
            </FormField>
            <FormField
              id="price"
              label="Price in taka"
              error={errors.price?.message}
            >
              {(field) => (
                <Input
                  type="number"
                  inputMode="numeric"
                  min={100}
                  placeholder="24500"
                  {...field}
                  {...register("price", { valueAsNumber: true })}
                />
              )}
            </FormField>
            <FormField
              id="location"
              label="Location"
              error={errors.location?.message}
            >
              {(field) => (
                <Input
                  placeholder="Dhanmondi, Dhaka"
                  {...field}
                  {...register("location")}
                />
              )}
            </FormField>
          </div>
        </FieldGroup>
      </Panel>

      <div className="space-y-5">
        <Panel
          title="Photos"
          description="Up to 6. The first one is the cover. JPG, PNG or WebP, up to 4 MB each."
        >
          <Controller
            control={control}
            name="images"
            render={({ field: { value, onChange } }) => (
              <div className="space-y-2">
                <ImageUploader
                  id="images"
                  aria-invalid={Boolean(errors.images)}
                  aria-describedby={errors.images ? "images-error" : undefined}
                  value={value}
                  onChange={onChange}
                  onBusyChange={setIsUploading}
                />
                {errors.images && (
                  <FieldError id="images-error">
                    {errors.images.message}
                  </FieldError>
                )}
              </div>
            )}
          />
        </Panel>
        <div className="space-y-3">
          {error && (
            <FieldError className="rounded-lg bg-destructive/10 px-3 py-2.5">
              {errorMessage(error)}
            </FieldError>
          )}
          <div className="flex flex-wrap gap-3">
            <SubmitButton
              size="lg"
              isPending={isPending || isSuccess}
              disabled={isUploading || (Boolean(listing) && !isDirty)}
            >
              {listing ? "Save changes" : "Send for review"}
            </SubmitButton>
            <Link
              href={listingsPath}
              className={buttonVariants({ size: "lg", variant: "outline" })}
            >
              Cancel
            </Link>
          </div>
          <p className="text-sm text-muted-foreground">
            {listing
              ? "A new price is live at once. Other changes hide the listing until an admin has reviewed it again."
              : "An admin reviews your listing before buyers can see it."}
          </p>
        </div>
      </div>
    </form>
  )
}

export function EditListing({ id }: { id: string }) {
  const { data, error, isPending, refetch } = useQuery({
    queryKey: ["own-listings", "details", id],
    queryFn: async () => (await api<OwnListing>(`/seller/listings/${id}`)).data,
    // A background reload must not replace what the seller is typing.
    staleTime: Infinity,
    gcTime: 0,
  })
  if (isPending) return <Skeleton className="h-112 rounded-xl" />
  if (error) {
    return (
      <LoadError
        title="The listing did not load"
        error={error}
        onRetry={refetch}
      />
    )
  }
  if (data.status === "sold") {
    return (
      <EmptyState
        icon={LockIcon}
        title="Sold listings cannot be edited"
        description="The order depends on these details, so they stay as they were when the buyer paid."
      >
        <Link href={listingsPath} className={buttonVariants()}>
          Back to my listings
        </Link>
      </EmptyState>
    )
  }
  return (
    <>
      {data.rejectionReason && (
        <p className="mb-5 rounded-xl border border-destructive/40 bg-destructive/10 p-4">
          <span className="font-semibold">Why it was rejected:</span>{" "}
          {data.rejectionReason}
        </p>
      )}
      <ListingForm listing={data} />
    </>
  )
}
