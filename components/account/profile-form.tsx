"use client"

import { useRef, useState } from "react"
import { useRouter } from "next/navigation"
import { zodResolver } from "@hookform/resolvers/zod"
import { useQueryClient } from "@tanstack/react-query"
import { CameraIcon } from "lucide-react"
import { useForm } from "react-hook-form"
import { toast } from "sonner"
import { z } from "zod"

import { Panel } from "@/components/dashboard/panel"
import { FormField } from "@/components/shared/form-field"
import { LoadError } from "@/components/shared/load-error"
import { SubmitButton } from "@/components/shared/submit-button"
import { UserAvatar } from "@/components/shared/user-avatar"
import { Button } from "@/components/ui/button"
import { FieldGroup } from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { Skeleton } from "@/components/ui/skeleton"
import { Spinner } from "@/components/ui/spinner"
import { Textarea } from "@/components/ui/textarea"
import { accountKey, useAccount } from "@/hooks/use-account"
import { api, errorMessage, uploadImage } from "@/lib/api"
import { useSession } from "@/lib/auth-client"
import { formatDate } from "@/lib/format"
import { isApprovedSeller } from "@/lib/roles"
import type { Account } from "@/lib/types"
import { businessSchema, imageFile } from "@/lib/validation/auth"
import { phoneSchema } from "@/lib/validation/checkout"

const personalSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, "Name must be at least 2 characters")
    .max(60, "Name must be at most 60 characters"),
  phone: phoneSchema.or(z.literal("")),
  address: z.string().trim().max(200, "Address must be at most 200 characters"),
})
const shopSchema = businessSchema.omit({ document: true })
type Personal = z.infer<typeof personalSchema>
type Shop = z.infer<typeof shopSchema>

// The name and photo also live in the session, which the header reads.
function useSaveAccount() {
  const router = useRouter()
  const queryClient = useQueryClient()
  const { refetch } = useSession()
  return async (path: string, body: object) => {
    const { message } = await api(path, { method: "PATCH", body })
    await Promise.all([
      queryClient.invalidateQueries({ queryKey: accountKey }),
      refetch(),
    ])
    router.refresh()
    toast.success(message)
  }
}

function PhotoPicker({ account }: { account: Account }) {
  const input = useRef<HTMLInputElement>(null)
  const [isUploading, setIsUploading] = useState(false)
  const save = useSaveAccount()

  async function handleFile(file: File | undefined) {
    if (input.current) input.current.value = ""
    if (!file) return
    const check = imageFile.safeParse(file)
    if (!check.success) {
      toast.error(check.error.issues[0].message)
      return
    }
    setIsUploading(true)
    try {
      await save("/users/me", { profileImage: await uploadImage(file) })
    } catch (error) {
      toast.error(errorMessage(error))
    } finally {
      setIsUploading(false)
    }
  }

  return (
    <div className="flex items-center gap-4">
      <UserAvatar
        name={account.name}
        image={account.profileImage}
        className="size-20 text-2xl"
      />
      <div className="space-y-1.5">
        <Button
          variant="outline"
          disabled={isUploading}
          onClick={() => input.current?.click()}
        >
          {isUploading ? <Spinner /> : <CameraIcon />}
          {account.profileImage ? "Change photo" : "Add photo"}
        </Button>
        <p className="text-sm text-muted-foreground">
          JPG, PNG or WebP, up to 4 MB
        </p>
        <input
          ref={input}
          type="file"
          accept="image/jpeg,image/png,image/webp"
          aria-label="Profile photo"
          tabIndex={-1}
          className="sr-only"
          onChange={(event) => handleFile(event.target.files?.[0])}
        />
      </div>
    </div>
  )
}

function PersonalForm({ account }: { account: Account }) {
  const save = useSaveAccount()
  const { register, handleSubmit, reset, formState } = useForm<Personal>({
    resolver: zodResolver(personalSchema),
    defaultValues: {
      name: account.name,
      phone: account.phone ?? "",
      address: account.address ?? "",
    },
  })
  const { errors, isSubmitting, isDirty } = formState

  async function onSubmit(values: Personal) {
    try {
      await save("/users/me", values)
      reset(values)
    } catch (error) {
      toast.error(errorMessage(error))
    }
  }

  return (
    <form noValidate onSubmit={handleSubmit(onSubmit)}>
      <FieldGroup>
        <FormField id="name" label="Full name" error={errors.name?.message}>
          {(field) => (
            <Input autoComplete="name" {...field} {...register("name")} />
          )}
        </FormField>
        <FormField
          id="email"
          label="Email"
          hint="You log in with this address. It cannot be changed here."
        >
          {(field) => <Input {...field} value={account.email} disabled />}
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
        <FormField
          id="address"
          label="Address"
          hint="Filled in for you at checkout."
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
        <SubmitButton
          isPending={isSubmitting}
          disabled={!isDirty}
          className="self-start"
        >
          Save changes
        </SubmitButton>
      </FieldGroup>
    </form>
  )
}

function ShopForm({ account }: { account: Account }) {
  const save = useSaveAccount()
  const { register, handleSubmit, reset, formState } = useForm<Shop>({
    resolver: zodResolver(shopSchema),
    defaultValues: {
      businessName: account.businessName ?? "",
      businessDescription: account.businessDescription ?? "",
    },
  })
  const { errors, isSubmitting, isDirty } = formState

  async function onSubmit(values: Shop) {
    try {
      await save("/users/me/business", values)
      reset(values)
    } catch (error) {
      toast.error(errorMessage(error))
    }
  }

  return (
    <form noValidate onSubmit={handleSubmit(onSubmit)}>
      <FieldGroup>
        <FormField
          id="businessName"
          label="Business name"
          hint="Buyers see this on your listings."
          error={errors.businessName?.message}
        >
          {(field) => <Input {...field} {...register("businessName")} />}
        </FormField>
        <FormField
          id="businessDescription"
          label="Business description"
          error={errors.businessDescription?.message}
        >
          {(field) => (
            <Textarea {...field} {...register("businessDescription")} />
          )}
        </FormField>
        <SubmitButton
          isPending={isSubmitting}
          disabled={!isDirty}
          className="self-start"
        >
          Save changes
        </SubmitButton>
      </FieldGroup>
    </form>
  )
}

export function Profile() {
  const { data: account, error, refetch } = useAccount()
  if (error) {
    return (
      <LoadError
        title="Your profile did not load"
        error={error}
        onRetry={refetch}
      />
    )
  }
  if (!account) {
    return (
      <div
        role="status"
        aria-label="Loading profile"
        className="grid gap-5 xl:grid-cols-2"
      >
        <Skeleton className="h-96 rounded-xl" />
      </div>
    )
  }
  return (
    <div className="grid items-start gap-5 xl:grid-cols-2">
      <Panel
        title="Personal details"
        description={`Member since ${formatDate(account.createdAt)}`}
      >
        <div className="space-y-6">
          <PhotoPicker account={account} />
          <PersonalForm account={account} />
        </div>
      </Panel>
      {isApprovedSeller(account) && (
        <Panel title="Business details">
          <ShopForm account={account} />
        </Panel>
      )}
    </div>
  )
}
