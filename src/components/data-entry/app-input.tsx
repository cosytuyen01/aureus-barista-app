import { useId, useState, type ComponentProps } from "react"
import type { Control, FieldValues, Path } from "react-hook-form"

import {
  InputGroup,
  InputGroupAddon,
  InputGroupButton,
  InputGroupInput,
} from "@/components/ui-compat/input-group"
import { m } from "@/lib/i18n"
import { cn } from "@/lib/utils"

import AppHugeIcon, { type IconName } from "../general/app-huge-icon"
import { FormControllerField } from "./form-field"
import { FloatingFieldOutline } from "./floating-field-outline"

export type InputAppSize = "sm" | "md" | "lg"

interface InputAppProps<T extends FieldValues> extends Pick<
  ComponentProps<"input">,
  "autoCapitalize" | "spellCheck" | "disabled"
> {
  name: Path<T>
  control: Control<T>
  /** Nhãn nằm trong ô; nổi lên mép viền khi focus, có giá trị hoặc trình duyệt tự điền. */
  label: string
  /** Chỉ hiện khi ô đang focus (lúc đó nhãn đã nổi lên khỏi vị trí placeholder). */
  placeholder?: string
  icon?: IconName
  /** Cỡ ô: `sm` 32px · `md` 36px (mặc định) · `lg` 48px. */
  size?: InputAppSize
  type?: "text" | "password" | "email" | "number"
  autoComplete?: string
  min?: string | number
  required?: boolean
  className?: string
  wrapperClassName?: string
  inputClassName?: string
  formatErrorMessage?: (message: string) => string
  readOnly?: boolean
}

/**
 * Nhãn nổi kiểu outlined: nằm giữa ô lúc nghỉ, nổi lên đè đường viền trên khi
 * focus, có giá trị hoặc trình duyệt tự điền. Trạng thái do CSS (`peer` +
 * `:placeholder-shown`) quyết định nên autofill không có sự kiện `change`
 * vẫn nổi đúng. Viền mở khuyết theo chiều rộng nhãn; nhãn có nền trong suốt
 * nên dùng được trên cả nền màu và gradient.
 */
export const floatingLabelClass =
  "pointer-events-none absolute top-1/2 left-3 z-10 max-w-[calc(100%-2rem)] -translate-y-1/2 truncate rounded-sm px-1 py-0.5 leading-normal text-muted-foreground transition-[top,left,font-size,color] duration-150 ease-out peer-disabled:opacity-50 peer-focus:text-primary peer-aria-invalid:text-destructive peer-[:is(:focus,:not(:placeholder-shown),:-webkit-autofill)]:top-0 peer-[:is(:focus,:not(:placeholder-shown),:-webkit-autofill)]:left-3 peer-[:is(:focus,:not(:placeholder-shown),:-webkit-autofill)]:font-normal motion-reduce:transition-none"

/**
 * Kích thước theo `size`. Class viết nguyên chữ (không ghép chuỗi) để Tailwind
 * quét được. `label` gồm cỡ chữ lúc nghỉ và lúc nổi lên mép viền.
 */
const SIZE_CLASS: Record<
  InputAppSize,
  {
    group: string
    label: string
    icon: string
    toggle: "icon-xs" | "icon-sm"
  }
> = {
  sm: {
    group: "h-8",
    label:
      "text-sm peer-[:is(:focus,:not(:placeholder-shown),:-webkit-autofill)]:text-2xs",
    icon: "size-3.5",
    toggle: "icon-xs",
  },
  md: {
    // Kích thước mặc định lấy từ inputFieldClass, cùng các ô nhập khác.
    group: "",
    label:
      "text-sm peer-[:is(:focus,:not(:placeholder-shown),:-webkit-autofill)]:text-xs",
    icon: "size-4",
    toggle: "icon-sm",
  },
  lg: {
    group: "h-12",
    label:
      "text-sm peer-[:is(:focus,:not(:placeholder-shown),:-webkit-autofill)]:text-xs",
    icon: "size-5",
    toggle: "icon-sm",
  },
}

/**
 * Class chung cho mọi input field trong data-entry/. Export từ đây để 1 nguồn
 * sửa duy nhất (h-9 + typography 14px). NumberInput và
 * InputDatePicker cùng import, đảm bảo visual đồng bộ khi đổi size/typography.
 */
export const inputFieldClass =
  "h-9 text-sm leading-5 placeholder:text-sm md:text-sm"
/** Gutter mặc định: 12px trước icon 16px; ô có icon dùng gap 12px. */
export const inputStartAddonClass = "pl-3 pr-0 py-0"
export const inputValueClass = "h-full px-4 text-sm leading-5 md:text-sm"
export const inputWrapFieldClass =
  "border-input/60 shadow-[0_2px_4px_rgba(15,23,42,0.03),0_10px_24px_-6px_rgba(15,23,42,0.09)] rounded-lg"

const InputApp = <T extends FieldValues>({
  name,
  control,
  label,
  placeholder,
  icon,
  size = "md",
  readOnly,
  type = "text",
  autoComplete,
  min,
  required,
  className,
  wrapperClassName,
  inputClassName,
  formatErrorMessage,
  disabled,
  autoCapitalize,
  spellCheck,
}: InputAppProps<T>) => {
  const inputId = useId()
  const sizeClass = SIZE_CLASS[size]
  const [showPassword, setShowPassword] = useState(false)
  const isPassword = type === "password"
  const inputType = isPassword && showPassword ? "text" : type

  return (
    <FormControllerField
      name={name}
      control={control}
      inputId={inputId}
      formatErrorMessage={formatErrorMessage}
    >
      {({ field, fieldState }) => (
        <InputGroup
          className={cn(
            "bg-card",
            inputFieldClass,
            sizeClass.group,
            inputWrapFieldClass,
            "border-transparent has-[[data-slot=input-group-control]:focus-visible]:border-transparent has-[[data-slot=input-group-control]:focus-visible]:ring-0 has-[[data-slot][aria-invalid=true]]:border-transparent has-[[data-slot][aria-invalid=true]]:ring-0",
            className,
            wrapperClassName
          )}
        >
          <FloatingFieldOutline
            label={
              <>
                {label}
                {required ? <span className="ml-0.5">*</span> : null}
              </>
            }
            insetClassName="w-3"
            labelClassName={
              size === "sm" ? "text-2xs font-normal" : "text-xs font-normal"
            }
            className="group-has-[[aria-invalid=true]]/input-group:border-destructive group-has-[[data-slot=input-group-control]:focus]/input-group:border-ring"
            ringClassName="group-has-[[data-slot=input-group-control]:focus-visible]/input-group:opacity-100 group-has-[[aria-invalid=true]]/input-group:border-destructive/20 group-has-[[aria-invalid=true]]/input-group:opacity-100 dark:group-has-[[aria-invalid=true]]/input-group:border-destructive/40"
            notchClassName="group-has-[input:is(:focus,:not(:placeholder-shown),:-webkit-autofill)]/input-group:max-w-[calc(100%-2rem)] group-has-[input:is(:focus,:not(:placeholder-shown),:-webkit-autofill)]/input-group:border-t-transparent"
          />
          {icon && (
            <InputGroupAddon className={inputStartAddonClass}>
              <AppHugeIcon
                icon={icon}
                className={cn("text-primary", sizeClass.icon)}
              />
            </InputGroupAddon>
          )}

          <div className="contents">
            <InputGroupInput
              {...field}
              id={inputId}
              disabled={disabled ?? field.disabled}
              autoCapitalize={autoCapitalize}
              spellCheck={spellCheck}
              aria-describedby={
                fieldState.error?.message ? `${inputId}-error` : undefined
              }
              value={field.value ?? ""}
              className={cn(
                inputValueClass,
                icon && "pl-3",
                "peer placeholder:opacity-0 placeholder:transition-opacity focus:placeholder:opacity-100",
                className,
                inputClassName
              )}
              min={min}
              readOnly={readOnly}
              type={inputType}
              // `:placeholder-shown` chỉ khớp khi có placeholder — một khoảng trắng đủ để nhận biết ô trống.
              placeholder={placeholder ?? " "}
              autoComplete={autoComplete}
              aria-required={required || undefined}
              aria-invalid={fieldState.invalid}
            />
            <label
              htmlFor={inputId}
              data-slot="floating-label"
              className={cn(
                floatingLabelClass,
                sizeClass.label,
                icon &&
                  (size === "lg"
                    ? "left-10"
                    : size === "sm"
                      ? "left-[2.125rem]"
                      : "left-9")
              )}
            >
              {label}
              {required ? (
                <span aria-hidden className="ml-0.5 text-destructive">
                  *
                </span>
              ) : null}
            </label>
          </div>

          {isPassword && (
            <InputGroupAddon align="inline-end">
              <InputGroupButton
                type="button"
                size={sizeClass.toggle}
                aria-label={
                  showPassword
                    ? m["auth.hidePassword"]()
                    : m["auth.showPassword"]()
                }
                aria-pressed={showPassword}
                onClick={() => setShowPassword((visible) => !visible)}
              >
                <AppHugeIcon
                  icon={showPassword ? "ViewIcon" : "ViewOffSlashIcon"}
                  className={cn("text-primary", sizeClass.icon)}
                  aria-hidden
                />
              </InputGroupButton>
            </InputGroupAddon>
          )}
        </InputGroup>
      )}
    </FormControllerField>
  )
}

export default InputApp
