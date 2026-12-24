"use client"

import { zodResolver } from "@hookform/resolvers/zod"
import { useForm } from "react-hook-form"
import { z } from "zod"

import { FormField } from "@/components/shared/form-field"
import { Button } from "@/components/ui/button"
import { FieldGroup } from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { contactEmail } from "@/lib/site"

const schema = z.object({
  name: z.string().trim().min(2, "Enter your name").max(60),
  subject: z.string().trim().min(3, "Say what it is about").max(120),
  message: z
    .string()
    .trim()
    .min(10, "Write at least 10 characters")
    .max(1500, "Write at most 1,500 characters"),
})
type Values = z.infer<typeof schema>

// The site has no mail service, so the message opens in the visitor's own
// email app. They keep a copy and can see that it was sent.
export function ContactForm() {
  const { register, handleSubmit, formState } = useForm<Values>({
    resolver: zodResolver(schema),
    defaultValues: { name: "", subject: "", message: "" },
  })
  const { errors } = formState

  function onSubmit({ name, subject, message }: Values) {
    const body = `${message}\n\n${name}`
    window.location.assign(
      `mailto:${contactEmail}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`
    )
  }

  return (
    <form noValidate onSubmit={handleSubmit(onSubmit)}>
      <FieldGroup>
        <FormField id="name" label="Your name" error={errors.name?.message}>
          {(field) => (
            <Input autoComplete="name" {...field} {...register("name")} />
          )}
        </FormField>
        <FormField
          id="subject"
          label="What is it about?"
          hint="For an order, add its ID."
          error={errors.subject?.message}
        >
          {(field) => <Input {...field} {...register("subject")} />}
        </FormField>
        <FormField id="message" label="Message" error={errors.message?.message}>
          {(field) => (
            <Textarea
              className="min-h-40"
              {...field}
              {...register("message")}
            />
          )}
        </FormField>
        <div className="space-y-2">
          <Button type="submit" size="lg">
            Write email
          </Button>
          <p className="text-sm text-muted-foreground">
            This opens your email app with the message filled in.
          </p>
        </div>
      </FieldGroup>
    </form>
  )
}
