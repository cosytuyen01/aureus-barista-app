import {
  type Control,
  Controller,
  type FieldPath,
  type FieldValues,
} from "react-hook-form"
import { resolveErrorMessage, useT } from "@/lib/i18n"
import { cn } from "@/lib/utils"
import { Textarea } from "@/components/ui/textarea" // Hàng chính chủ Shadcn
import {
  Field,
  FieldDescription,
  FieldError,
  FieldLabel,
} from "@/components/ui/field"

interface Props<TFieldValues extends FieldValues> {
  name: FieldPath<TFieldValues>
  control: Control<TFieldValues>
  label?: string
  description?: string
  placeholder?: string
  maxLength?: number
  showCounter?: boolean
  className?: string
  rows?: number
  disabled?: boolean
  showResize?: boolean
}

const TextAreaApp = <TFieldValues extends FieldValues>({
  name,
  control,
  label,
  description,
  placeholder,
  maxLength,
  showCounter = false,
  className,
  rows = 4,
  disabled = false,
  showResize = false,
}: Props<TFieldValues>) => {
  const { dict } = useT()
  return (
    <Controller
      name={name}
      control={control}
      render={({ field, fieldState }) => (
        <Field data-invalid={fieldState.invalid} className="w-full">
          <div className="flex items-center justify-between">
            {label && (
              <FieldLabel className="text-xs font-semibold lg:text-sm">
                {label}
              </FieldLabel>
            )}
            {/* Bộ đếm ký tự dùng hàng nội bộ */}
            {showCounter && maxLength && (
              <span
                className={cn(
                  "rounded border px-1.5 py-0.5 text-[10px] font-medium tabular-nums",
                  field.value?.length >= maxLength
                    ? "bg-destructive/10 text-destructive"
                    : "text-muted-foreground"
                )}
              >
                {field.value?.length || 0}/{maxLength}
              </span>
            )}
          </div>

          <Textarea
            {...field}
            value={field.value ?? ""}
            id={name}
            disabled={disabled}
            rows={rows}
            maxLength={maxLength}
            placeholder={placeholder}
            className={cn(
              !showResize && "resize-none",
              "bg-card transition-all placeholder:text-sm md:text-sm", // Khóa resize để chiều cao ô nhập không nhảy theo nội dung
              fieldState.invalid &&
                "border-destructive focus-visible:ring-destructive",
              className
            )}
            aria-invalid={fieldState.invalid}
          />

          {Boolean(description || fieldState.invalid) && (
            <div className="mt-1.5 flex items-start justify-between gap-2">
              <div className="flex-1">
                {fieldState.invalid ? (
                  <FieldError
                    errors={[
                      fieldState.error && {
                        ...fieldState.error,
                        message: resolveErrorMessage(
                          fieldState.error.message,
                          dict
                        ),
                      },
                    ]}
                  />
                ) : (
                  description && (
                    <FieldDescription>{description}</FieldDescription>
                  )
                )}
              </div>
            </div>
          )}
        </Field>
      )}
    />
  )
}

export default TextAreaApp
