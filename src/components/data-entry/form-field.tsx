"use client"

import * as React from "react"
import type { FieldError } from "react-hook-form"

import { resolveErrorMessage, useT } from "@/lib/i18n"
import { cn } from "@/lib/utils"
import {
  Field,
  FieldError as UiFieldError,
  FieldLabel,
} from "@/components/ui/field"

export interface FormFieldProps {
  label?: string
  required?: boolean
  invalid?: boolean
  error?: FieldError
  className?: string
  children: React.ReactNode
}

export function FormField({
  label,
  required,
  invalid,
  error,
  className,
  children,
}: FormFieldProps) {
  const { dict } = useT()
  const showError = invalid && !!error
  // Schema Zod ghi khoá i18n (`users.validation.fullNameMin`) — dịch ở đây
  // để mọi ô form hiện đúng ngôn ngữ; câu thường giữ nguyên.
  const shownError =
    error?.message != null
      ? { ...error, message: resolveErrorMessage(error.message, dict) }
      : error

  return (
    <Field data-invalid={showError} className={className}>
      {label ? (
        <FieldLabel className={cn("text-xs font-semibold lg:text-sm")}>
          {label}
          {required ? (
            <span aria-hidden className="ml-0.5 text-destructive">
              *
            </span>
          ) : null}
        </FieldLabel>
      ) : null}
      {children}
      {showError ? <UiFieldError errors={[shownError]} /> : null}
    </Field>
  )
}
