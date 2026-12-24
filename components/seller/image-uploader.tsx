"use client"

import { useRef, useState } from "react"
import Image from "next/image"
import { ImagePlusIcon, StarIcon, XIcon } from "lucide-react"
import { toast } from "sonner"

import { Button } from "@/components/ui/button"
import { Spinner } from "@/components/ui/spinner"
import { errorMessage, uploadImage } from "@/lib/api"
import { cn } from "@/lib/utils"
import { imageFile } from "@/lib/validation/auth"
import { MAX_IMAGES } from "@/lib/validation/listing"

// Photos are uploaded as soon as they are chosen, so saving is quick and a
// failed upload is noticed at once.
export function ImageUploader({
  value,
  onChange,
  onBusyChange,
  ...control
}: {
  value: string[]
  onChange: (images: string[]) => void
  onBusyChange: (isBusy: boolean) => void
  id: string
  "aria-invalid": boolean
  "aria-describedby": string | undefined
}) {
  const input = useRef<HTMLInputElement>(null)
  const [uploading, setUploading] = useState(0)
  const room = MAX_IMAGES - value.length - uploading

  async function handleFiles(list: FileList | null) {
    const files = [...(list ?? [])]
    if (input.current) input.current.value = ""
    const valid = files.filter((file) => {
      const check = imageFile.safeParse(file)
      if (!check.success) {
        toast.error(`${file.name}: ${check.error.issues[0].message}`)
      }
      return check.success
    })
    if (valid.length > room) {
      toast.info(`You can add ${MAX_IMAGES} photos. The rest were left out.`)
    }
    const chosen = valid.slice(0, room)
    if (!chosen.length) return

    setUploading(chosen.length)
    onBusyChange(true)
    const results = await Promise.allSettled(chosen.map(uploadImage))
    const urls = results.flatMap((result) =>
      result.status === "fulfilled" ? [result.value] : []
    )
    const failure = results.find((result) => result.status === "rejected")
    if (failure) toast.error(errorMessage(failure.reason))
    if (urls.length) onChange([...value, ...urls])
    setUploading(0)
    onBusyChange(false)
  }

  return (
    <div className="space-y-3">
      <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3">
        {value.map((image, index) => (
          <li
            key={image}
            className="relative aspect-4/3 overflow-hidden rounded-lg bg-muted"
          >
            <Image
              src={image}
              alt={`Photo ${index + 1}`}
              fill
              sizes="240px"
              className="object-cover"
            />
            {index === 0 ? (
              <span className="absolute bottom-0 left-0 rounded-tr-lg bg-ink px-2 py-1 text-xs font-semibold text-ink-foreground">
                Cover
              </span>
            ) : (
              <Button
                type="button"
                variant="secondary"
                size="icon-sm"
                aria-label={`Use photo ${index + 1} as the cover`}
                className="absolute bottom-1.5 left-1.5"
                onClick={() =>
                  onChange([image, ...value.filter((other) => other !== image)])
                }
              >
                <StarIcon />
              </Button>
            )}
            <Button
              type="button"
              variant="secondary"
              size="icon-sm"
              aria-label={`Remove photo ${index + 1}`}
              className="absolute top-1.5 right-1.5"
              onClick={() => onChange(value.filter((other) => other !== image))}
            >
              <XIcon />
            </Button>
          </li>
        ))}
        {Array.from({ length: uploading }, (_, index) => (
          <li
            key={index}
            role="status"
            aria-label="Uploading photo"
            className="flex aspect-4/3 items-center justify-center rounded-lg bg-muted"
          >
            <Spinner className="size-6" />
          </li>
        ))}
        {room > 0 && (
          <li>
            <label
              htmlFor={control.id}
              className={cn(
                "flex aspect-4/3 cursor-pointer flex-col items-center justify-center gap-1.5 rounded-lg border border-dashed border-input text-sm font-medium hover:bg-muted has-focus-visible:border-ring has-focus-visible:ring-3 has-focus-visible:ring-ring/50",
                control["aria-invalid"] && "border-destructive"
              )}
            >
              <ImagePlusIcon aria-hidden className="size-6" />
              Add photos
              <input
                ref={input}
                type="file"
                multiple
                accept="image/jpeg,image/png,image/webp"
                className="sr-only"
                onChange={(event) => handleFiles(event.target.files)}
                {...control}
              />
            </label>
          </li>
        )}
      </ul>
    </div>
  )
}
