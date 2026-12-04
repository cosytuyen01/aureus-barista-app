import { useId } from "react"
import type { Control, FieldValues, Path } from "react-hook-form"
import { NumericFormat, type NumericFormatProps } from "react-number-format"

import {
  InputGroup,
  InputGroupAddon,
  InputGroupInput,
} from "@/components/ui-compat/input-group"
import { cn } from "@/lib/utils"

import AppHugeIcon, { type IconName } from "../general/app-huge-icon"
import {
  floatingLabelClass,
  inputFieldClass,
  inputStartAddonClass,
  inputValueClass,
  inputWrapFieldClass,
} from "./app-input"
import { FloatingFieldOutline } from "./floating-field-outline"
import { FormControllerField } from "./form-field"

interface NumberInputProps<T extends FieldValues> extends Omit<
  NumericFormatProps,
  "customInput" | "name"
> {
  name: Path<T>
  control: Control<T>
  label?: string
  /** Ẩn label nhưng vẫn giữ accessible name qua aria. */
  hideLabel?: boolean
  placeholder?: string
  icon?: IconName
  required?: boolean
  /**
   * true: giá trị số thực (tiền tệ/số lượng) — lưu floatValue.
   * false (default): chuỗi định danh (SĐT, mã số thuế...) — giữ nguyên số 0 đầu.
   */
  isCurrency?: boolean
}

export function NumberInput<T extends FieldValues>({
  control,
  name,
  label,
  hideLabel,
  placeholder,
  icon,
  className,
  required,
  isCurrency = false,
  ...props
}: NumberInputProps<T>) {
  const generatedId = useId()
  const inputId = props.id ?? generatedId
  const floatingLabel = hideLabel ? undefined : (label ?? placeholder)

  return (
    <FormControllerField control={control} name={name} inputId={inputId}>
      {({
        field: { onChange, value, ref: inputRef, ...field },
        fieldState,
      }) => (
        <InputGroup
          className={cn(
            inputFieldClass,
            inputWrapFieldClass,
            "bg-card",
            floatingLabel &&
              "border-transparent has-[[data-slot=input-group-control]:focus-visible]:border-transparent has-[[data-slot=input-group-control]:focus-visible]:ring-0 has-[[data-slot][aria-invalid=true]]:border-transparent has-[[data-slot][aria-invalid=true]]:ring-0",
            className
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
              insetClassName="w-3"
              className="group-has-[[aria-invalid=true]]/input-group:border-destructive group-has-[[data-slot=input-group-control]:focus]/input-group:border-ring"
              ringClassName="group-has-[[data-slot=input-group-control]:focus-visible]/input-group:opacity-100 group-has-[[aria-invalid=true]]/input-group:border-destructive/20 group-has-[[aria-invalid=true]]/input-group:opacity-100 dark:group-has-[[aria-invalid=true]]/input-group:border-destructive/40"
              notchClassName="group-has-[input:is(:focus,:not(:placeholder-shown),:-webkit-autofill)]/input-group:max-w-[calc(100%-2rem)] group-has-[input:is(:focus,:not(:placeholder-shown),:-webkit-autofill)]/input-group:border-t-transparent"
            />
          )}
          {icon && (
            <InputGroupAddon className={inputStartAddonClass}>
              <AppHugeIcon icon={icon} className="size-4 text-primary" />
            </InputGroupAddon>
          )}

          <div className="contents">
            <NumericFormat
              {...field}
              {...props}
              id={inputId}
              getInputRef={props.getInputRef ?? inputRef}
              value={value}
              customInput={InputGroupInput}
              allowLeadingZeros={!isCurrency}
              placeholder={floatingLabel ? placeholder || " " : placeholder}
              // Chuỗi định danh giữ số 0 đầu; tiền tệ/số lượng lưu giá trị số.
              onValueChange={(values) => {
                onChange(isCurrency ? values.floatValue : values.value)
              }}
              className={cn(
                inputFieldClass,
                inputValueClass,
                icon && "pl-3",
                "peer",
                floatingLabel &&
                  "placeholder:opacity-0 focus:placeholder:opacity-100",
                floatingLabel &&
                  floatingLabel === placeholder &&
                  "focus:placeholder:opacity-0"
              )}
              aria-invalid={fieldState.invalid}
              aria-required={required || undefined}
              aria-describedby={
                [
                  props["aria-describedby"],
                  fieldState.invalid && fieldState.error
                    ? `${inputId}-error`
                    : undefined,
                ]
                  .filter(Boolean)
                  .join(" ") || undefined
              }
              aria-label={
                props["aria-label"] ?? (hideLabel ? label : undefined)
              }
            />
            {floatingLabel && (
              <label
                htmlFor={inputId}
                data-slot="floating-label"
                className={cn(
                  floatingLabelClass,
                  "text-sm peer-[:is(:focus,:not(:placeholder-shown),:-webkit-autofill)]:text-xs",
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
        </InputGroup>
      )}
    </FormControllerField>
  )
}
