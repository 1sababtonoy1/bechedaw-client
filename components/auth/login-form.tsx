"use client"

import Link from "next/link"
import { useRouter } from "next/navigation"
import { zodResolver } from "@hookform/resolvers/zod"
import { useForm } from "react-hook-form"
import { toast } from "sonner"

import { GoogleButton } from "@/components/auth/google-button"
import { PasswordInput } from "@/components/auth/password-input"
import { FormField } from "@/components/shared/form-field"
import { SubmitButton } from "@/components/shared/submit-button"
import { FieldError, FieldGroup, FieldSeparator } from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { clearToken } from "@/lib/api"
import { signIn } from "@/lib/auth-client"
import { dashboardPath } from "@/lib/roles"
import { loginSchema, type LoginValues } from "@/lib/validation/auth"

export function LoginForm({
  next,
  notice,
}: {
  next: string | null
  notice?: string
}) {
  const router = useRouter()
  const { register, handleSubmit, setError, formState } = useForm<LoginValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: "", password: "" },
  })
  const { errors, isSubmitting, isSubmitSuccessful } = formState

  async function onSubmit(values: LoginValues) {
    clearToken()
    const { data, error } = await signIn.email(values)
    if (error) {
      setError("root", {
        message:
          error.status === 401
            ? "The email or password is not correct."
            : (error.message ??
              "Login did not work. Check your connection and try again."),
      })
      return
    }
    toast.success(`Welcome back, ${data.user.name}`)
    const { role } = data.user as { role?: string }
    // Buyers come to shop; sellers and admins come to work.
    router.push(next ?? (role === "user" ? "/" : dashboardPath({ role })))
    router.refresh()
  }

  const registerHref = next
    ? `/register?next=${encodeURIComponent(next)}`
    : "/register"

  return (
    // "post" keeps the password out of the address if someone submits before
    // the JavaScript has loaded.
    <form method="post" onSubmit={handleSubmit(onSubmit)} noValidate>
      <FieldGroup>
        {(errors.root || notice) && (
          <FieldError className="rounded-lg bg-destructive/10 px-3 py-2.5">
            {errors.root?.message ?? notice}
          </FieldError>
        )}
        <FormField id="email" label="Email" error={errors.email?.message}>
          {(control) => (
            <Input
              type="email"
              autoComplete="email"
              {...control}
              {...register("email")}
            />
          )}
        </FormField>
        <FormField
          id="password"
          label="Password"
          error={errors.password?.message}
        >
          {(control) => (
            <PasswordInput
              autoComplete="current-password"
              {...control}
              {...register("password")}
            />
          )}
        </FormField>
        <SubmitButton
          size="lg"
          isPending={isSubmitting || (isSubmitSuccessful && !errors.root)}
        >
          Log in
        </SubmitButton>
        <FieldSeparator>or</FieldSeparator>
        <GoogleButton next={next} />
        <p className="text-center text-muted-foreground">
          New to Bechedaw?{" "}
          <Link
            href={registerHref}
            className="font-semibold text-brand underline-offset-4 hover:underline"
          >
            Create an account
          </Link>
        </p>
      </FieldGroup>
    </form>
  )
}
