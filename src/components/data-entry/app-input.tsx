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
  /** Cỡ ô: `sm` 32px · `md` 40px (mặc định) · `lg` 48px. */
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
 * vẫn nổi đúng. Nền `bg-card` che đoạn viền phía sau — `--card` và `--popover`
 * cùng màu nên dùng được trong thẻ, sheet và dialog.
 */
const floatingLabelClass =
  "pointer-events-none absolute top-1/2 z-10 max-w-[calc(100%-0.5rem)] -translate-y-1/2 truncate rounded-sm px-1 leading-none text-muted-foreground transition-[top,font-size,color] duration-150 ease-out peer-disabled:opacity-50 peer-focus:text-primary peer-aria-invalid:text-destructive peer-[:is(:focus,:not(:placeholder-shown),:-webkit-autofill)]:top-0 peer-[:is(:focus,:not(:placeholder-shown),:-webkit-autofill)]:bg-card peer-[:is(:focus,:not(:placeholder-shown),:-webkit-autofill)]:font-medium motion-reduce:transition-none"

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
      "text-xs peer-[:is(:focus,:not(:placeholder-shown),:-webkit-autofill)]:text-2xs",
    icon: "size-3.5",
    toggle: "icon-xs",
  },
  md: {
    group: "h-10",
    label:
      "text-sm peer-[:is(:focus,:not(:placeholder-shown),:-webkit-autofill)]:text-xs",
    icon: "size-4",
    toggle: "icon-sm",
  },
  lg: {
    group: "h-12",
    label:
      "text-base peer-[:is(:focus,:not(:placeholder-shown),:-webkit-autofill)]:text-xs",
    icon: "size-5",
    toggle: "icon-sm",
  },
}

/**
 * Class chung cho mọi input field trong data-entry/. Export từ đây để 1 nguồn
 * sửa duy nhất (h-9 + placeholder:text-sm + md:text-sm). NumberInput và
 * InputDatePicker cùng import, đảm bảo visual đồng bộ khi đổi size/typography.
 */
export const inputFieldClass = "h-9 placeholder:text-sm text-base md:text-sm"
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
            sizeClass.group,
            inputWrapFieldClass,
            className,
            wrapperClassName
          )}
        >
          {icon && (
            <InputGroupAddon>
              <AppHugeIcon
                icon={icon}
                className={cn("text-muted-foreground", sizeClass.icon)}
              />
            </InputGroupAddon>
          )}

          {/* Wrapper không `overflow-hidden` (nhãn nổi phải lòi lên trên viền), nên nền autofill
              — vẽ theo hộp vuông của ô nhập — sẽ đè lên góc bo của InputGroup. Ô nhập vừa lấy
              bo góc của wrapper, vừa bị `clip-path` cắt đúng bo đó: một số trình duyệt (Safari)
              vẽ nền autofill không theo `border-radius`, `clip-path` thì cắt mọi thứ vẽ ra. */}
          <div className="relative h-full min-w-0 flex-1 rounded-[inherit]">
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
                "peer h-full rounded-[inherit] [clip-path:inset(0_round_calc(var(--radius-md)-1px))] text-base placeholder:text-sm placeholder:opacity-0 placeholder:transition-opacity focus:placeholder:opacity-100 md:text-sm",
                icon && "pl-1.5",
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
                icon ? "left-0.5" : "left-1"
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
                  className={cn("text-muted-foreground", sizeClass.icon)}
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
