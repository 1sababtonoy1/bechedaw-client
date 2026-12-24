"use client"

import { useRef, useState } from "react"
import { zodResolver } from "@hookform/resolvers/zod"
import { useQuery } from "@tanstack/react-query"
import { PlusIcon, ShapesIcon, UploadIcon } from "lucide-react"
import { useForm, useWatch } from "react-hook-form"
import { toast } from "sonner"
import { z } from "zod"

import { DataTable, type Column } from "@/components/dashboard/data-table"
import { StatusBadge } from "@/components/dashboard/status-badge"
import { ListingTitle } from "@/components/listings/listing-title"
import { ConfirmDialog } from "@/components/shared/confirm-dialog"
import { FormField } from "@/components/shared/form-field"
import { SubmitButton } from "@/components/shared/submit-button"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Checkbox } from "@/components/ui/checkbox"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { FieldGroup } from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Spinner } from "@/components/ui/spinner"
import { Textarea } from "@/components/ui/textarea"
import { useAction } from "@/hooks/use-action"
import { api, errorMessage, uploadImage } from "@/lib/api"
import { formatCount } from "@/lib/format"
import type { Category } from "@/lib/types"
import { imageFile } from "@/lib/validation/auth"

const reload = [["admin-categories"], ["categories"], ["analytics"]]

const schema = z.object({
  name: z
    .string()
    .trim()
    .min(2, "Name must be at least 2 characters")
    .max(40, "Name must be at most 40 characters"),
  description: z
    .string()
    .trim()
    .min(10, "Description must be at least 10 characters")
    .max(200, "Description must be at most 200 characters"),
  image: z.url({
    protocol: /^https$/,
    error: "Upload an image or enter an https link",
  }),
  isActive: z.boolean(),
})
type Values = z.infer<typeof schema>

function CategoryForm({
  category,
  onClose,
}: {
  category?: Category
  onClose: () => void
}) {
  const input = useRef<HTMLInputElement>(null)
  const [isUploading, setIsUploading] = useState(false)
  const { register, handleSubmit, setValue, control, formState } =
    useForm<Values>({
      resolver: zodResolver(schema),
      defaultValues: {
        name: category?.name ?? "",
        description: category?.description ?? "",
        image: category?.image ?? "",
        isActive: category?.isActive ?? true,
      },
    })
  const { errors } = formState
  const isActive = useWatch({ control, name: "isActive" })
  const save = useAction(
    (values: Values) =>
      category
        ? api(`/admin/categories/${category._id}`, {
            method: "PATCH",
            body: values,
          })
        : api("/admin/categories", { method: "POST", body: values }),
    { reload, onDone: onClose }
  )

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
      setValue("image", await uploadImage(file), { shouldValidate: true })
    } catch (error) {
      toast.error(errorMessage(error))
    } finally {
      setIsUploading(false)
    }
  }

  return (
    <form
      noValidate
      onSubmit={handleSubmit((values) => save.mutate(values))}
      className="grid gap-4"
    >
      <DialogHeader>
        <DialogTitle className="text-lg font-bold">
          {category ? "Edit category" : "New category"}
        </DialogTitle>
        <DialogDescription>
          Buyers see the name, description and image on the category page.
        </DialogDescription>
      </DialogHeader>
      <FieldGroup>
        <FormField id="name" label="Name" error={errors.name?.message}>
          {(field) => <Input {...field} {...register("name")} />}
        </FormField>
        <FormField
          id="description"
          label="Description"
          error={errors.description?.message}
        >
          {(field) => <Textarea {...field} {...register("description")} />}
        </FormField>
        <FormField
          id="image"
          label="Image"
          hint="Upload a file, or paste a link from images.unsplash.com."
          error={errors.image?.message}
        >
          {(field) => (
            <div className="flex gap-2">
              <Input
                type="url"
                placeholder="https://"
                {...field}
                {...register("image")}
              />
              <Button
                type="button"
                variant="outline"
                disabled={isUploading}
                onClick={() => input.current?.click()}
              >
                {isUploading ? <Spinner /> : <UploadIcon />}
                Upload
              </Button>
              <input
                ref={input}
                type="file"
                accept="image/jpeg,image/png,image/webp"
                aria-label="Category image"
                tabIndex={-1}
                className="sr-only"
                onChange={(event) => handleFile(event.target.files?.[0])}
              />
            </div>
          )}
        </FormField>
        <div className="flex items-center gap-2.5">
          <Checkbox
            id="isActive"
            checked={isActive}
            onCheckedChange={(checked) => setValue("isActive", checked)}
          />
          <Label htmlFor="isActive">Show this category to buyers</Label>
        </div>
      </FieldGroup>
      <DialogFooter>
        <Button type="button" variant="outline" onClick={onClose}>
          Go back
        </Button>
        <SubmitButton isPending={save.isPending} disabled={isUploading}>
          {category ? "Save changes" : "Create category"}
        </SubmitButton>
      </DialogFooter>
    </form>
  )
}

export function CategoriesTable() {
  const [editing, setEditing] = useState<Category | "new" | null>(null)
  const [toDelete, setToDelete] = useState<Category | null>(null)
  const query = useQuery({
    queryKey: ["admin-categories"],
    queryFn: async () => {
      const { data } = await api<Category[]>("/admin/categories")
      // The API sends all of them at once.
      const meta = {
        page: 1,
        limit: data.length,
        total: data.length,
        totalPages: 1,
      }
      return { data, meta }
    },
  })
  const remove = useAction(
    (id: string) => api(`/admin/categories/${id}`, { method: "DELETE" }),
    { reload, onDone: () => setToDelete(null) }
  )

  const columns: Column<Category>[] = [
    {
      header: "Category",
      isTitle: true,
      cell: ({ name, image, description }) => (
        <ListingTitle title={name} image={image} detail={description} />
      ),
    },
    {
      header: "Listings",
      align: "right",
      cell: ({ listingCount = 0 }) => formatCount(listingCount),
    },
    {
      header: "Status",
      cell: ({ isActive }) =>
        isActive ? (
          <StatusBadge kind="account" status="active" />
        ) : (
          <Badge variant="outline" className="h-6 rounded-md">
            Hidden
          </Badge>
        ),
    },
    {
      header: "Actions",
      isActions: true,
      align: "right",
      cell: (category) => (
        <span className="inline-flex gap-2">
          <Button
            size="sm"
            variant="secondary"
            aria-label={`Edit ${category.name}`}
            onClick={() => setEditing(category)}
          >
            Edit
          </Button>
          <Button
            size="sm"
            variant="destructive"
            aria-label={`Delete ${category.name}`}
            disabled={Boolean(category.listingCount)}
            title={
              category.listingCount
                ? "This category has listings. Hide it instead."
                : undefined
            }
            onClick={() => setToDelete(category)}
          >
            Delete
          </Button>
        </span>
      ),
    },
  ]

  return (
    <>
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <p className="text-muted-foreground">
          Categories with listings cannot be deleted. Hide them instead.
        </p>
        <Button onClick={() => setEditing("new")}>
          <PlusIcon />
          New category
        </Button>
      </div>
      <DataTable
        caption="Categories"
        columns={columns}
        query={query}
        rowKey={({ _id }) => _id}
        hrefForPage={() => "/dashboard/admin/categories"}
        empty={{
          icon: ShapesIcon,
          title: "No categories yet",
          description: "Sellers need at least one category to list an item.",
        }}
      />
      <Dialog open={Boolean(editing)} onOpenChange={() => setEditing(null)}>
        <DialogContent className="sm:max-w-lg">
          <CategoryForm
            category={editing === "new" || !editing ? undefined : editing}
            onClose={() => setEditing(null)}
          />
        </DialogContent>
      </Dialog>
      <ConfirmDialog
        open={Boolean(toDelete)}
        onOpenChange={() => setToDelete(null)}
        title="Delete this category?"
        description={`${toDelete?.name ?? "It"} has no listings. This cannot be undone.`}
        confirmLabel="Delete category"
        isPending={remove.isPending}
        onConfirm={() => toDelete && remove.mutate(toDelete._id)}
      />
    </>
  )
}
