"use client"

import { zodResolver } from "@hookform/resolvers/zod"
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import { ClockIcon, FileWarningIcon } from "lucide-react"
import { useForm, type Resolver } from "react-hook-form"
import { toast } from "sonner"

import { BusinessFields } from "@/components/seller/business-fields"
import { SellingSteps } from "@/components/seller/selling-steps"
import { SubmitButton } from "@/components/shared/submit-button"
import { Button } from "@/components/ui/button"
import { FieldGroup } from "@/components/ui/field"
import { Skeleton } from "@/components/ui/skeleton"
import { errorMessage } from "@/lib/api"
import { formatDate } from "@/lib/format"
import {
  applicationKey,
  getMyApplication,
  sendApplication,
} from "@/lib/seller-application"
import { cn } from "@/lib/utils"
import { businessSchema, type BusinessValues } from "@/lib/validation/auth"

function ApplicationForm({
  defaults,
}: {
  defaults?: Pick<BusinessValues, "businessName" | "businessDescription">
}) {
  const queryClient = useQueryClient()
  const { register, control, handleSubmit, formState } =
    useForm<BusinessValues>({
      resolver: zodResolver(
        businessSchema
      ) as unknown as Resolver<BusinessValues>,
      defaultValues: {
        businessName: defaults?.businessName ?? "",
        businessDescription: defaults?.businessDescription ?? "",
      },
    })
  const { mutate, isPending } = useMutation({
    mutationFn: sendApplication,
    onSuccess: () => {
      toast.success("Application sent for review")
      return queryClient.invalidateQueries({ queryKey: applicationKey })
    },
    onError: (error) => toast.error(errorMessage(error)),
  })

  return (
    <form noValidate onSubmit={handleSubmit((values) => mutate(values))}>
      <FieldGroup>
        <BusinessFields
          register={register}
          control={control}
          errors={formState.errors}
        />
        <SubmitButton size="lg" isPending={isPending} className="self-start">
          Send application
        </SubmitButton>
      </FieldGroup>
    </form>
  )
}

const card = "rounded-xl border bg-card p-5 sm:p-7"

// The dashboard version: the steps fill the space beside the application.
export function SellerStatusPage() {
  return (
    <div className="grid items-start gap-5 xl:grid-cols-[1.7fr_1fr]">
      <SellerStatus />
      <SellingSteps />
    </div>
  )
}

// The seller application of the current user: its status, or the form to send
// one. Used by new sellers and by buyers who want to sell.
export function SellerStatus() {
  const { data, error, isPending, refetch } = useQuery({
    queryKey: applicationKey,
    queryFn: getMyApplication,
  })

  if (isPending) {
    return (
      <div role="status" aria-label="Loading">
        <Skeleton className="h-96 rounded-xl" />
      </div>
    )
  }

  if (error) {
    return (
      <div className={cn(card, "space-y-4")}>
        <h2 className="text-2xl font-extrabold">
          Your application could not be loaded
        </h2>
        <p className="text-muted-foreground">{errorMessage(error)}</p>
        <Button onClick={() => refetch()}>Try again</Button>
      </div>
    )
  }

  if (data?.status === "pending") {
    return (
      <div className={cn(card, "space-y-6")}>
        <div className="space-y-2">
          <h2 className="text-2xl leading-tight font-extrabold font-stretch-115%">
            Your application is under review
          </h2>
          <p className="max-w-prose text-muted-foreground">
            An admin is checking your details. Once you are approved, this page
            becomes your seller dashboard. You can shop in the meantime.
          </p>
        </div>
        <dl className="space-y-4 border-t pt-6 *:grid *:gap-0.5 sm:*:grid-cols-[9rem_1fr] [&_dt]:text-muted-foreground">
          <div>
            <dt>Status</dt>
            <dd className="flex items-center gap-2 font-semibold">
              <ClockIcon aria-hidden className="size-4" />
              Waiting for review
            </dd>
          </div>
          <div>
            <dt>Sent</dt>
            <dd>{formatDate(data.createdAt)}</dd>
          </div>
          <div>
            <dt>Business name</dt>
            <dd>{data.businessName}</dd>
          </div>
          <div>
            <dt>You will sell</dt>
            <dd>{data.businessDescription}</dd>
          </div>
        </dl>
      </div>
    )
  }

  return (
    <div className={cn(card, "space-y-6")}>
      <div className="space-y-3">
        <h2 className="text-2xl leading-tight font-extrabold font-stretch-115%">
          {data
            ? "Your application was not approved"
            : "Send your seller application"}
        </h2>
        {data?.rejectionReason && (
          <p className="flex items-start gap-2 rounded-lg bg-destructive/10 p-3 text-destructive">
            <FileWarningIcon aria-hidden className="mt-0.5 size-5 shrink-0" />
            {data.rejectionReason}
          </p>
        )}
        <p className="max-w-prose text-muted-foreground">
          {data
            ? "Correct the details below and send it again."
            : "Tell us about your business. An admin reviews it before you can list items."}
        </p>
      </div>
      <ApplicationForm defaults={data ?? undefined} />
    </div>
  )
}
