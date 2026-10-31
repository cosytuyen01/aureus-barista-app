"use client"

import { useState } from "react"
import {
  Controller,
  type Control,
  type FieldValues,
  type Path,
} from "react-hook-form"
import {
  InputGroup,
  InputGroupAddon,
  InputGroupInput,
} from "@/components/ui/input-group"
import AppHugeIcon from "../general/app-huge-icon"
import { type IconName } from "../general/app-huge-icon"
import { cn } from "@/lib/utils"
import { FormField } from "./form-field"
interface InputAppProps<T extends FieldValues> {
  name: Path<T>
  control: Control<T>
  label?: string
  /** Ẩn label nhưng vẫn giữ accessible name qua aria. */
  hideLabel?: boolean
  placeholder?: string
  icon?: IconName
  type?: "text" | "password" | "email" | "number"
  autoComplete?: string
  min?: string | number
  required?: boolean
  className?: string
  readOnly?: boolean
}

/**
 * Class chung cho mọi input field trong data-entry/. Export từ đây để 1 nguồn
 * sửa duy nhất (h-9 + placeholder:text-sm + md:text-sm). NumberInput và
 * InputDatePicker cùng import, đảm bảo visual đồng bộ khi đổi size/typography.
 */
export const inputFieldClass = "h-9 placeholder:text-sm md:text-sm"

const InputApp = <T extends FieldValues>({
  name,
  control,
  label,
  hideLabel,
  placeholder,
  icon,
  readOnly,
  type = "text",
  autoComplete,
  min,
  required,
  className,
}: InputAppProps<T>) => {
  const [showPassword, setShowPassword] = useState(false)
  const isPassword = type === "password"
  const inputType = isPassword && showPassword ? "text" : type

  return (
    <Controller
      name={name}
      control={control}
      render={({ field, fieldState }) => (
        <FormField
          label={hideLabel ? undefined : label}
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

            <InputGroupInput
              {...field}
              value={field.value ?? ""}
              className={cn(inputFieldClass, className)}
              min={min}
              readOnly={readOnly}
              type={inputType}
              placeholder={placeholder}
              autoComplete={autoComplete}
              aria-label={hideLabel ? label : undefined}
              aria-invalid={fieldState.invalid}
            />

            {isPassword && (
              <InputGroupAddon
                align="inline-end"
                className="cursor-pointer"
                onClick={() => setShowPassword(!showPassword)}
              >
                {showPassword ? (
                  <AppHugeIcon
                    icon="ViewIcon"
                    className="size-4 text-muted-foreground"
                  />
                ) : (
                  <AppHugeIcon
                    icon="ViewOffSlashIcon"
                    className="size-4 text-muted-foreground"
                  />
                )}
              </InputGroupAddon>
            )}
          </InputGroup>
        </FormField>
      )}
    />
  )
}

export default InputApp
