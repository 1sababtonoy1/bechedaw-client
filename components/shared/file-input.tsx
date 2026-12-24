"use client"

import { useRef } from "react"
import { UploadIcon, XIcon } from "lucide-react"

import { Button } from "@/components/ui/button"

export function FileInput({
  value,
  onChange,
  accept,
  prompt,
  ...control
}: {
  value: File | undefined
  onChange: (file: File | undefined) => void
  accept: string
  prompt: string
  id: string
  "aria-invalid": boolean
  "aria-describedby": string | undefined
}) {
  const input = useRef<HTMLInputElement>(null)
  return (
    <div className="flex h-10 items-center gap-2 rounded-lg border border-dashed border-input pr-1 has-focus-visible:border-ring has-focus-visible:ring-3 has-focus-visible:ring-ring/50 has-aria-invalid:border-destructive">
      <label
        htmlFor={control.id}
        className="flex min-w-0 flex-1 cursor-pointer items-center gap-2 px-3 text-sm"
      >
        <UploadIcon aria-hidden className="size-4 shrink-0" />
        <span className={value ? "truncate" : "text-muted-foreground"}>
          {value?.name ?? prompt}
        </span>
      </label>
      <input
        ref={input}
        type="file"
        accept={accept}
        className="sr-only"
        onChange={(event) => onChange(event.target.files?.[0])}
        {...control}
      />
      {value && (
        <Button
          type="button"
          variant="ghost"
          size="icon-sm"
          aria-label={`Remove ${value.name}`}
          onClick={() => {
            if (input.current) input.current.value = ""
            onChange(undefined)
          }}
        >
          <XIcon />
        </Button>
      )}
    </div>
  )
}
