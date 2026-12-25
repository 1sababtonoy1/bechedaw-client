"use client"

import { useRef, useState } from "react"
import { useRouter } from "next/navigation"
import { zodResolver } from "@hookform/resolvers/zod"
import { useQueryClient } from "@tanstack/react-query"
import { CameraIcon } from "lucide-react"
import { useForm } from "react-hook-form"
import { toast } from "sonner"
import { z } from "zod"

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
import { isApprovedSeller, roleNames } from "@/lib/roles"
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

// The button always answers a click. A disabled one looked broken.
const nothingToSave = "Nothing to save yet. Change a field first."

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
    <div className="space-y-1.5">
      <Button
        variant="secondary"
        disabled={isUploading}
        onClick={() => input.current?.click()}
      >
        {isUploading ? <Spinner /> : <CameraIcon />}
        {account.profileImage ? "Change photo" : "Add photo"}
      </Button>
      <p className="text-sm text-ink-muted">JPG, PNG or WebP, up to 4 MB</p>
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
  )
}

function ProfileHeader({ account }: { account: Account }) {
  return (
    <section
      aria-label="Your account"
      className="on-ink flex flex-wrap items-center gap-x-6 gap-y-5 rounded-xl bg-ink p-5 text-ink-foreground sm:p-7 dark:border"
    >
      <UserAvatar
        name={account.name}
        image={account.profileImage}
        className="size-20 *:data-[slot=avatar-fallback]:text-2xl sm:size-24 sm:*:data-[slot=avatar-fallback]:text-3xl"
      />
      <div className="min-w-0 flex-1 basis-40">
        <h2 className="text-2xl leading-tight font-extrabold wrap-break-word font-stretch-115%">
          {account.name}
        </h2>
        <p className="text-ink-muted">
          {roleNames[account.role]}, member since{" "}
          {formatDate(account.createdAt)}
        </p>
      </div>
      <PhotoPicker account={account} />
    </section>
  )
}

// What the fields are for on the left, the fields on the right. This fills the
// page with one section as well as with two.
function SettingsSection({
  title,
  description,
  children,
}: {
  title: string
  description: string
  children: React.ReactNode
}) {
  return (
    <section className="grid gap-x-10 gap-y-5 rounded-xl border bg-card p-5 sm:p-7 lg:grid-cols-[minmax(0,1fr)_minmax(0,2.5fr)]">
      <div className="space-y-1">
        <h2 className="text-lg leading-snug font-bold">{title}</h2>
        <p className="max-w-prose text-muted-foreground">{description}</p>
      </div>
      {children}
    </section>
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
    if (!isDirty) {
      toast.info(nothingToSave)
      return
    }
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
        <div className="grid items-start gap-5 sm:grid-cols-2">
          <FormField id="name" label="Full name" error={errors.name?.message}>
            {(field) => (
              <Input autoComplete="name" {...field} {...register("name")} />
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
          <FormField
            id="email"
            label="Email"
            hint="You log in with this address. It cannot be changed here."
          >
            {(field) => (
              <Input
                {...field}
                value={account.email}
                readOnly
                className="bg-muted dark:bg-transparent"
              />
            )}
          </FormField>
          <FormField
            id="address"
            label="Address"
            hint={
              account.role === "admin"
                ? undefined
                : "Filled in for you at checkout."
            }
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
        </div>
        <SubmitButton isPending={isSubmitting} className="self-start">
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
    if (!isDirty) {
      toast.info(nothingToSave)
      return
    }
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
        <SubmitButton isPending={isSubmitting} className="self-start">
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
      <div role="status" aria-label="Loading profile" className="space-y-5">
        <Skeleton className="h-36 rounded-xl" />
        <Skeleton className="h-72 rounded-xl" />
      </div>
    )
  }
  return (
    <div className="space-y-5">
      <ProfileHeader account={account} />
      <SettingsSection
        title="Personal details"
        description="Your name and how to reach you."
      >
        <PersonalForm account={account} />
      </SettingsSection>
      {isApprovedSeller(account) && (
        <SettingsSection
          title="Business details"
          description="The shop name buyers see, and what you sell."
        >
          <ShopForm account={account} />
        </SettingsSection>
      )}
    </div>
  )
}
