"use client"

import Link from "next/link"
import { useRouter } from "next/navigation"
import { zodResolver } from "@hookform/resolvers/zod"
import { AnimatePresence, motion } from "motion/react"
import {
  Controller,
  useForm,
  useWatch,
  type Control,
  type FieldErrors,
  type Resolver,
  type UseFormRegister,
} from "react-hook-form"
import { toast } from "sonner"

import { AuthPanel } from "@/components/auth/auth-panel"
import { GoogleButton } from "@/components/auth/google-button"
import { PasswordInput } from "@/components/auth/password-input"
import { BusinessFields } from "@/components/seller/business-fields"
import { FileInput } from "@/components/shared/file-input"
import { FormField } from "@/components/shared/form-field"
import { SubmitButton } from "@/components/shared/submit-button"
import { FieldError, FieldGroup, FieldSeparator } from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { api, clearToken, errorMessage, uploadImage } from "@/lib/api"
import { signUp, useSession } from "@/lib/auth-client"
import { sendApplication } from "@/lib/seller-application"
import {
  registerSchema,
  type BusinessValues,
  type RegisterValues,
} from "@/lib/validation/auth"

const accountTypes = [
  {
    value: "buy",
    label: "I want to buy",
    detail: "Start shopping right away",
    tag: [
      "Find it for less.",
      "Verified sellers, reviewed listings, secure payment.",
    ],
  },
  {
    value: "sell",
    label: "I want to sell",
    detail: "An admin checks your details first",
    tag: [
      "Turn it into cash.",
      "List your first item as soon as your account is approved.",
    ],
  },
] as const

export function RegisterForm({
  next,
  defaultType,
}: {
  next: string | null
  defaultType: "buy" | "sell"
}) {
  const router = useRouter()
  const { refetch: refetchSession } = useSession()
  const form = useForm<RegisterValues>({
    resolver: zodResolver(
      registerSchema
    ) as unknown as Resolver<RegisterValues>,
    defaultValues: {
      accountType: defaultType,
      name: "",
      email: "",
      password: "",
      businessName: "",
      businessDescription: "",
    },
  })
  const { register, control, handleSubmit, setError, formState } = form
  const { errors, isSubmitting, isSubmitSuccessful } = formState
  const accountType = useWatch({ control, name: "accountType" })
  const selected = accountTypes.find(({ value }) => value === accountType)!

  async function onSubmit(values: RegisterValues) {
    clearToken()
    const { error } = await signUp.email({
      name: values.name,
      email: values.email,
      password: values.password,
      // Read by the sign-up hook in lib/auth.ts, which sets the role.
      accountType: values.accountType,
    } as Parameters<typeof signUp.email>[0])
    if (error) {
      if (error.code?.startsWith("USER_ALREADY_EXISTS")) {
        setError(
          "email",
          { message: "This email already has an account. Log in instead." },
          { shouldFocus: true }
        )
      } else {
        setError("root", {
          message:
            error.message ??
            "Your account was not created. Check your connection and try again.",
        })
      }
      return
    }

    // The account exists from here on. What fails below can be done later
    // from the dashboard, so it must not look like a failed registration.
    if (values.photo) {
      try {
        const profileImage = await uploadImage(values.photo)
        await api("/users/me", { method: "PATCH", body: { profileImage } })
        await refetchSession()
      } catch {
        toast.warning(
          "Your photo could not be uploaded. Add it later in profile settings."
        )
      }
    }
    if (values.accountType === "sell") {
      try {
        await sendApplication(values)
        toast.success(
          "Account created. Your seller application is under review."
        )
      } catch (applicationError) {
        toast.warning(
          `Your account is ready, but the seller application was not sent. ${errorMessage(applicationError)}`
        )
      }
      router.push("/dashboard/seller")
    } else {
      toast.success("Account created. Happy hunting!")
      router.push(next ?? "/")
    }
    router.refresh()
  }

  const loginHref = next ? `/login?next=${encodeURIComponent(next)}` : "/login"

  return (
    <AuthPanel
      title="Create your account"
      description="One account for buying, and for selling once you are approved."
      tag={
        <div aria-live="polite" className="space-y-3">
          <p className="text-4xl leading-none font-extrabold font-stretch-90%">
            {selected.tag[0]}
          </p>
          <p className="text-lg leading-snug font-medium">{selected.tag[1]}</p>
        </div>
      }
    >
      {/* "post" keeps the password out of the address if someone submits
          before the JavaScript has loaded. */}
      <form method="post" onSubmit={handleSubmit(onSubmit)} noValidate>
        <FieldGroup>
          {errors.root && (
            <FieldError className="rounded-lg bg-destructive/10 px-3 py-2.5">
              {errors.root.message}
            </FieldError>
          )}

          <fieldset>
            <legend className="mb-2 text-sm font-medium">
              What brings you here?
            </legend>
            <div className="grid grid-cols-2 rounded-xl bg-muted p-1">
              {accountTypes.map(({ value, label, detail }) => (
                <label
                  key={value}
                  className="relative cursor-pointer rounded-lg px-3 py-2.5 has-focus-visible:ring-3 has-focus-visible:ring-ring/50"
                >
                  <input
                    type="radio"
                    value={value}
                    className="sr-only"
                    {...register("accountType")}
                  />
                  {accountType === value && (
                    <motion.span
                      layoutId="account-type"
                      className="absolute inset-0 rounded-lg border-2 border-brand bg-background"
                      transition={{
                        type: "spring",
                        stiffness: 500,
                        damping: 40,
                      }}
                    />
                  )}
                  <span className="relative block font-semibold">{label}</span>
                  <span className="relative block text-sm text-muted-foreground">
                    {detail}
                  </span>
                </label>
              ))}
            </div>
          </fieldset>

          <FormField id="name" label="Full name" error={errors.name?.message}>
            {(field) => (
              <Input autoComplete="name" {...field} {...register("name")} />
            )}
          </FormField>
          <FormField id="email" label="Email" error={errors.email?.message}>
            {(field) => (
              <Input
                type="email"
                autoComplete="email"
                {...field}
                {...register("email")}
              />
            )}
          </FormField>
          <FormField
            id="password"
            label="Password"
            hint="At least 6 characters, with one uppercase and one lowercase letter."
            error={errors.password?.message}
          >
            {(field) => (
              <PasswordInput
                autoComplete="new-password"
                {...field}
                {...register("password")}
              />
            )}
          </FormField>
          <Controller
            control={control}
            name="photo"
            render={({ field: { value, onChange } }) => (
              <FormField
                id="photo"
                label="Profile photo (optional)"
                hint="JPG, PNG or WebP, up to 4 MB. You can add it later in your profile."
                error={errors.photo?.message}
              >
                {(field) => (
                  <FileInput
                    value={value}
                    onChange={onChange}
                    accept="image/jpeg,image/png,image/webp"
                    prompt="Choose a photo"
                    {...field}
                  />
                )}
              </FormField>
            )}
          />

          <AnimatePresence initial={false}>
            {accountType === "sell" && (
              <motion.div
                key="business"
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: "auto", opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
                transition={{ duration: 0.25 }}
                // Room for focus rings, which overflow-hidden would cut off.
                className="-mx-1 overflow-hidden px-1"
              >
                <FieldGroup className="pb-1">
                  <h2 className="border-t pt-5 text-xl font-bold">
                    About your business
                  </h2>
                  <BusinessFields
                    register={
                      register as unknown as UseFormRegister<BusinessValues>
                    }
                    control={control as unknown as Control<BusinessValues>}
                    errors={errors as FieldErrors<BusinessValues>}
                  />
                </FieldGroup>
              </motion.div>
            )}
          </AnimatePresence>

          <SubmitButton
            size="lg"
            isPending={isSubmitting || (isSubmitSuccessful && !errors.root)}
          >
            Create account
          </SubmitButton>
          {accountType === "buy" && (
            <>
              <FieldSeparator>or</FieldSeparator>
              <GoogleButton next={next} />
            </>
          )}
          <p className="text-center text-muted-foreground">
            Already have an account?{" "}
            <Link
              href={loginHref}
              className="font-semibold text-brand underline-offset-4 hover:underline"
            >
              Log in
            </Link>
          </p>
        </FieldGroup>
      </form>
    </AuthPanel>
  )
}
