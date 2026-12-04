import { useId } from "react"
import type { Control, FieldPath, FieldValues } from "react-hook-form"
import { cn } from "@/lib/utils"
import { Textarea } from "@/components/ui/textarea"
import { FieldDescription } from "@/components/ui/field"
import { FormControllerField } from "./form-field"
import {
  floatingLabelClass,
  inputFieldClass,
  inputWrapFieldClass,
} from "./app-input"
import { FloatingFieldOutline } from "./floating-field-outline"
import AppHugeIcon, { type IconName } from "../general/app-huge-icon"

interface Props<TFieldValues extends FieldValues> {
  name: FieldPath<TFieldValues>
  control: Control<TFieldValues>
  label?: string
  icon?: IconName
  required?: boolean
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
  icon,
  required,
  description,
  placeholder,
  maxLength,
  showCounter = false,
  className,
  rows = 4,
  disabled = false,
  showResize = false,
}: Props<TFieldValues>) => {
  const inputId = useId()
  const floatingLabel = label ?? placeholder

  return (
    <FormControllerField
      name={name}
      control={control}
      inputId={inputId}
      className="w-full"
    >
      {({ field, fieldState }) => (
        <>
          {/* Bộ đếm ký tự dùng hàng nội bộ */}
          {showCounter && maxLength && (
            <span
              className={cn(
                "self-end rounded border px-1.5 py-0.5 text-3xs font-medium tabular-nums",
                field.value?.length >= maxLength
                  ? "bg-destructive/10 text-destructive"
                  : "text-muted-foreground"
              )}
            >
              {field.value?.length || 0}/{maxLength}
            </span>
          )}

          <div
            className={cn(
              "group/textarea relative border bg-card",
              inputWrapFieldClass,
              floatingLabel
                ? "border-transparent"
                : fieldState.invalid
                  ? "border-destructive ring-2 ring-destructive/20 dark:ring-destructive/40"
                  : "focus-within:border-ring focus-within:ring-2 focus-within:ring-ring/30"
            )}
          >
            {floatingLabel && (
              <FloatingFieldOutline
                label={
                  <>
                    {floatingLabel}
                    {required ? <span className="ml-0.5">*</span> : null}
                  </>
                }
                className={
                  fieldState.invalid
                    ? "border-destructive"
                    : "group-focus-within/textarea:border-ring"
                }
                ringClassName={cn(
                  "group-focus-within/textarea:opacity-100",
                  fieldState.invalid &&
                    "border-destructive/20 opacity-100 dark:border-destructive/40"
                )}
                notchClassName="group-has-[textarea:is(:focus,:not(:placeholder-shown))]/textarea:max-w-[calc(100%-1rem)] group-has-[textarea:is(:focus,:not(:placeholder-shown))]/textarea:border-t-transparent"
              />
            )}
            {icon && (
              <AppHugeIcon
                icon={icon}
                className="pointer-events-none absolute top-3 left-3 size-4 text-primary"
              />
            )}
            <Textarea
              {...field}
              value={field.value ?? ""}
              id={inputId}
              disabled={disabled}
              rows={rows}
              maxLength={maxLength}
              placeholder={floatingLabel ? placeholder || " " : placeholder}
              className={cn(
                inputFieldClass,
                "peer h-auto border-0 bg-transparent px-4 shadow-none transition-colors focus-visible:ring-0 aria-invalid:ring-0 dark:bg-transparent",
                icon && "pl-10",
                showResize ? "resize-y" : "resize-none",
                floatingLabel &&
                  "placeholder:opacity-0 focus:placeholder:opacity-100",
                floatingLabel &&
                  floatingLabel === placeholder &&
                  "focus:placeholder:opacity-0",
                className
              )}
              aria-required={required || undefined}
              aria-invalid={fieldState.invalid}
              aria-describedby={
                fieldState.invalid && fieldState.error
                  ? `${inputId}-error`
                  : description && !fieldState.invalid
                    ? `${inputId}-description`
                    : undefined
              }
            />
            {floatingLabel && (
              <label
                htmlFor={inputId}
                data-slot="floating-label"
                className={cn(
                  floatingLabelClass,
                  "top-1.5 left-3 translate-y-0 text-sm peer-[:is(:focus,:not(:placeholder-shown),:-webkit-autofill)]:-translate-y-1/2 peer-[:is(:focus,:not(:placeholder-shown),:-webkit-autofill)]:text-xs",
                  icon && "left-9"
                )}
              >
                {floatingLabel}
                {required ? (
                  <span aria-hidden className="ml-0.5 text-destructive">
                    *
                  </span>
                ) : null}
              </label>
            )}
          </div>

          {description && !fieldState.invalid && (
            <FieldDescription id={`${inputId}-description`}>
              {description}
            </FieldDescription>
          )}
        </>
      )}
    </FormControllerField>
  )
}

export default TextAreaApp
