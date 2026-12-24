"use client"

import { useEffect, useState } from "react"
import { keepPreviousData, useQuery } from "@tanstack/react-query"
import { FileTextIcon, InboxIcon } from "lucide-react"

import { StatusBadge } from "@/components/dashboard/status-badge"
import { FilterSelect, Toolbar } from "@/components/dashboard/toolbar"
import { ConfirmDialog } from "@/components/shared/confirm-dialog"
import { EmptyState } from "@/components/shared/empty-state"
import { LoadError } from "@/components/shared/load-error"
import { Pagination } from "@/components/shared/pagination"
import { ReasonDialog } from "@/components/shared/reason-dialog"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Skeleton } from "@/components/ui/skeleton"
import { useAction } from "@/hooks/use-action"
import { useQueryParams } from "@/hooks/use-query-params"
import { api, apiFile, errorMessage, type PageMeta } from "@/lib/api"
import { formatDate } from "@/lib/format"
import type { SellerApplication } from "@/lib/seller-application"
import type { Person } from "@/lib/types"

type Application = SellerApplication & {
  applicant?: Person
  nidOrDocument: { contentType: string; size?: number }
}

// The document is loaded with the admin's token and never gets an address
// that could be passed on.
function DocumentView({ id }: { id: string }) {
  const [file, setFile] = useState<{ url: string; isPdf: boolean }>()
  const [error, setError] = useState<string>()

  useEffect(() => {
    let url: string | undefined
    let isGone = false
    apiFile(`/admin/seller-applications/${id}/document`)
      .then((blob) => {
        if (isGone) return
        url = URL.createObjectURL(blob)
        setFile({ url, isPdf: blob.type === "application/pdf" })
      })
      .catch((reason) => !isGone && setError(errorMessage(reason)))
    return () => {
      isGone = true
      if (url) URL.revokeObjectURL(url)
    }
  }, [id])

  if (error) return <p role="alert">{error}</p>
  if (!file) return <Skeleton className="h-[60svh]" />
  return file.isPdf ? (
    <iframe
      src={file.url}
      title="Identity or business document"
      className="h-[60svh] w-full rounded-lg border"
    />
  ) : (
    // A private blob cannot go through the image optimizer.
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={file.url}
      alt="Identity or business document"
      className="max-h-[60svh] w-full rounded-lg object-contain"
    />
  )
}

export function ApplicationCard({ application }: { application: Application }) {
  const [dialog, setDialog] = useState<
    "document" | "approve" | "reject" | null
  >(null)
  const close = () => setDialog(null)
  const path = `/admin/seller-applications/${application._id}`
  const reload = [["applications"], ["accounts"], ["analytics"]]
  const approve = useAction(() => api(`${path}/approve`, { method: "PATCH" }), {
    reload,
    onDone: close,
  })
  const reject = useAction(
    (reason: string) =>
      api(`${path}/reject`, { method: "PATCH", body: { reason } }),
    { reload, onDone: close }
  )
  const { applicant, status } = application

  return (
    <article className="space-y-4 rounded-xl border bg-card p-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0">
          <h3 className="text-lg leading-snug font-bold">
            {application.businessName}
          </h3>
          <p className="truncate text-sm text-muted-foreground">
            {applicant?.name ?? "Deleted account"}
            {applicant?.email && `, ${applicant.email}`}
          </p>
        </div>
        <StatusBadge kind="review" status={status} />
      </div>
      <p className="max-w-prose">{application.businessDescription}</p>
      {application.rejectionReason && (
        <p>
          <span className="text-muted-foreground">Rejected because:</span>{" "}
          {application.rejectionReason}
        </p>
      )}
      <div className="flex flex-wrap items-center gap-2">
        <span className="mr-auto text-sm text-muted-foreground">
          Sent {formatDate(application.createdAt)}
          {application.reviewedAt &&
            `, decided ${formatDate(application.reviewedAt)}`}
        </span>
        <Button variant="outline" onClick={() => setDialog("document")}>
          <FileTextIcon />
          View document
        </Button>
        {status === "pending" && (
          <>
            <Button variant="destructive" onClick={() => setDialog("reject")}>
              Reject
            </Button>
            <Button onClick={() => setDialog("approve")}>Approve</Button>
          </>
        )}
      </div>

      <Dialog open={dialog === "document"} onOpenChange={close}>
        <DialogContent className="sm:max-w-3xl">
          <DialogHeader>
            <DialogTitle className="text-lg font-bold">
              {application.businessName}
            </DialogTitle>
            <DialogDescription>
              Private document. Only admins can open it.
            </DialogDescription>
          </DialogHeader>
          <DocumentView id={application._id} />
        </DialogContent>
      </Dialog>
      <ConfirmDialog
        open={dialog === "approve"}
        onOpenChange={close}
        title="Approve this seller?"
        description={`${application.businessName} can create listings right away. The applicant gets a notification.`}
        confirmLabel="Approve"
        destructive={false}
        isPending={approve.isPending}
        onConfirm={() => approve.mutate()}
      />
      <ReasonDialog
        open={dialog === "reject"}
        onOpenChange={close}
        title="Reject this application?"
        description="The applicant reads your reason and can apply again."
        confirmLabel="Reject"
        destructive
        isPending={reject.isPending}
        onConfirm={(reason) => reject.mutate(reason)}
      />
    </article>
  )
}

export function useApplications(query: Record<string, string | undefined>) {
  return useQuery({
    queryKey: ["applications", query],
    queryFn: () =>
      api<Application[], PageMeta>("/admin/seller-applications", { query }),
    placeholderData: keepPreviousData,
  })
}

export function Applications() {
  const { values, set, hrefForPage } = useQueryParams("status")
  const { data, error, isPending, refetch } = useApplications(values)

  return (
    <>
      <Toolbar>
        <FilterSelect
          label="Application status"
          value={values.status}
          options={[
            { value: "", label: "Every application" },
            { value: "pending", label: "Waiting for review" },
            { value: "approved", label: "Approved" },
            { value: "rejected", label: "Rejected" },
          ]}
          onChange={(status) => set({ status })}
        />
      </Toolbar>
      {isPending ? (
        <div
          role="status"
          aria-label="Loading applications"
          className="grid gap-4 xl:grid-cols-2"
        >
          {[0, 1].map((index) => (
            <Skeleton key={index} className="h-48 rounded-xl" />
          ))}
        </div>
      ) : error ? (
        <LoadError
          title="Applications did not load"
          error={error}
          onRetry={refetch}
        />
      ) : data.data.length ? (
        <div className="space-y-5">
          <h2 className="sr-only">Applications</h2>
          <ul className="grid items-start gap-4 xl:grid-cols-2">
            {data.data.map((application) => (
              <li key={application._id}>
                <ApplicationCard application={application} />
              </li>
            ))}
          </ul>
          <Pagination
            page={data.meta.page}
            totalPages={data.meta.totalPages}
            hrefFor={hrefForPage}
          />
        </div>
      ) : (
        <EmptyState
          icon={InboxIcon}
          title="No applications here"
          description="New seller applications wait here until you decide."
        />
      )}
    </>
  )
}
