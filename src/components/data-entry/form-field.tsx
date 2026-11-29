import * as React from "react"
import {
  Controller,
  type Control,
  type ControllerFieldState,
  type ControllerRenderProps,
  type FieldError,
  type FieldPath,
  type FieldValues,
} from "react-hook-form"

import {
  Field,
  FieldError as UiFieldError,
  FieldLabel,
} from "@/components/ui/field"
import { resolveErrorMessage } from "@/lib/i18n"
import { cn } from "@/lib/utils"

// ─── FormField ───────────────────────────────────────────────────────────────

export interface FormFieldProps {
  label?: string
  /** Id của ô nhập: nhãn trỏ `htmlFor` tới nó, dòng lỗi nhận id `${inputId}-error`. */
  inputId?: string
  /** Dịch câu lỗi; mặc định `resolveErrorMessage` (khoá i18n → câu). */
  formatErrorMessage?: (message: string) => string
  required?: boolean
  invalid?: boolean
  error?: FieldError
  className?: string
  children: React.ReactNode
}

/** Khung một ô form: nhãn (kèm dấu `*` khi bắt buộc), ô nhập, dòng báo lỗi. */
export function FormField({
  label,
  inputId,
  formatErrorMessage = resolveErrorMessage,
  required,
  invalid,
  error,
  className,
  children,
}: FormFieldProps) {
  const showError = invalid && !!error
  // Schema Zod ghi khoá i18n (`farmers.validation.fullNameMin`) — dịch ở đây
  // để mọi ô form hiện đúng ngôn ngữ; câu thường giữ nguyên.
  const shownError =
    error?.message != null
      ? { ...error, message: formatErrorMessage(error.message) }
      : error

  return (
    <Field data-invalid={showError} className={className}>
      {label ? (
        <FieldLabel htmlFor={inputId} className={cn("text-sm font-semibold")}>
          {label}
          {required ? (
            <span aria-hidden className="ml-0.5 text-destructive">
              *
            </span>
          ) : null}
        </FieldLabel>
      ) : null}
      {children}
      {showError ? (
        <UiFieldError
          id={inputId ? `${inputId}-error` : undefined}
          errors={[shownError]}
        />
      ) : null}
    </Field>
  )
}

// ─── FormControllerField ─────────────────────────────────────────────────────

export interface FormControllerRenderProps<
  TFieldValues extends FieldValues,
  TName extends FieldPath<TFieldValues>,
> {
  field: ControllerRenderProps<TFieldValues, TName>
  fieldState: ControllerFieldState
}

/**
 * Generic giống `Controller` (giá trị form, tên ô, giá trị sau resolver) để
 * `field.value` mang đúng kiểu của ô — form dùng schema có transform vẫn suy
 * kiểu đúng.
 */
export interface FormControllerFieldProps<
  TFieldValues extends FieldValues,
  TName extends FieldPath<TFieldValues> = FieldPath<TFieldValues>,
  TTransformedValues = TFieldValues,
> extends Omit<FormFieldProps, "children" | "invalid" | "error"> {
  name: TName
  control: Control<TFieldValues, unknown, TTransformedValues>
  /** Vẽ ô nhập từ `field` / `fieldState` của react-hook-form. */
  children: (
    props: FormControllerRenderProps<TFieldValues, TName>
  ) => React.ReactNode
}

/**
 * `Controller` của react-hook-form bọc sẵn `FormField`: trạng thái lỗi và câu
 * báo lỗi lấy thẳng từ `fieldState`, nên mọi ô form (input, số, select…) hiện
 * nhãn và lỗi giống nhau.
 *
 * @example
 * <FormControllerField name="teamId" control={control} label={d.team} required>
 *   {({ field }) => <TeamSelect {...field} />}
 * </FormControllerField>
 */
export function FormControllerField<
  TFieldValues extends FieldValues,
  TName extends FieldPath<TFieldValues> = FieldPath<TFieldValues>,
  TTransformedValues = TFieldValues,
>({
  name,
  control,
  children,
  ...fieldProps
}: FormControllerFieldProps<TFieldValues, TName, TTransformedValues>) {
  return (
    <Controller
      name={name}
      control={control}
      render={({ field, fieldState }) => (
        <FormField
          {...fieldProps}
          invalid={fieldState.invalid}
          error={fieldState.error}
        >
          {children({ field, fieldState })}
        </FormField>
      )}
    />
  )
}
