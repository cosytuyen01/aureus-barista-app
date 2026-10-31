"use client"

import {
  Controller,
  type Control,
  type FieldValues,
  type Path,
} from "react-hook-form"
import { NumericFormat, type NumericFormatProps } from "react-number-format"
import {
  InputGroup,
  InputGroupAddon,
  InputGroupInput,
} from "@/components/ui/input-group"
import AppHugeIcon from "../general/app-huge-icon"
import { type IconName } from "../general/app-huge-icon"
import { cn } from "@/lib/utils"
import { FormField } from "./form-field"
import { inputFieldClass } from "./app-input"

interface NumberInputProps<T extends FieldValues> extends Omit<
  NumericFormatProps,
  "customInput" | "name"
> {
  name: Path<T>
  control: Control<T>
  label?: string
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
  placeholder,
  icon,
  className,
  required,
  isCurrency = false,
  ...props
}: NumberInputProps<T>) {
  return (
    <Controller
      control={control}
      name={name}
      render={({ field: { onChange, value, ...field }, fieldState }) => (
        <FormField
          label={label}
          required={required}
          invalid={fieldState.invalid}
          error={fieldState.error}
        >
          <InputGroup className={cn("h-9 overflow-hidden bg-card", className)}>
            {icon && (
              <InputGroupAddon>
                <AppHugeIcon
                  icon={icon}
                  className="size-4 text-muted-foreground"
                />
              </InputGroupAddon>
            )}

            <NumericFormat
              {...field}
              {...props}
              value={value}
              customInput={InputGroupInput}
              allowLeadingZeros={!isCurrency}
              placeholder={placeholder}
              // isCurrency=false (default): giữ nguyên chuỗi nhập (không parse qua Number) để không mất số 0 đầu
              // isCurrency=true: đẩy giá trị number (floatValue) vào form
              onValueChange={(values) => {
                onChange(isCurrency ? values.floatValue : values.value)
              }}
              className={inputFieldClass}
              aria-invalid={fieldState.invalid}
            />
          </InputGroup>
        </FormField>
      )}
    />
  )
}
