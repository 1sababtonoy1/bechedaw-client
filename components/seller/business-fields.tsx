"use client"

import {
  Controller,
  type Control,
  type FieldErrors,
  type UseFormRegister,
} from "react-hook-form"

import { FileInput } from "@/components/shared/file-input"
import { FormField } from "@/components/shared/form-field"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import type { BusinessValues } from "@/lib/validation/auth"

// Shared by registration and the seller application form.
export function BusinessFields({
  register,
  control,
  errors,
}: {
  register: UseFormRegister<BusinessValues>
  control: Control<BusinessValues>
  errors: FieldErrors<BusinessValues>
}) {
  return (
    <>
      <FormField
        id="businessName"
        label="Business name"
        hint="Buyers see this on your listings. Your own name is fine."
        error={errors.businessName?.message}
      >
        {(field) => (
          <Input
            autoComplete="organization"
            {...field}
            {...register("businessName")}
          />
        )}
      </FormField>
      <FormField
        id="businessDescription"
        label="What will you sell?"
        error={errors.businessDescription?.message}
      >
        {(field) => (
          <Textarea {...field} {...register("businessDescription")} />
        )}
      </FormField>
      <Controller
        control={control}
        name="document"
        render={({ field: { value, onChange } }) => (
          <FormField
            id="document"
            label="NID or business document"
            hint="JPG, PNG or PDF, up to 1 MB. Only admins can open it."
            error={errors.document?.message}
          >
            {(field) => (
              <FileInput
                value={value}
                onChange={onChange}
                accept="image/jpeg,image/png,application/pdf"
                prompt="Choose a file"
                {...field}
              />
            )}
          </FormField>
        )}
      />
    </>
  )
}
