import * as React from "react"
import dayjs from "dayjs"
import customParseFormat from "dayjs/plugin/customParseFormat"
import type { Control, FieldPath, FieldValues } from "react-hook-form"

// Kích hoạt plugin để parse được định dạng
dayjs.extend(customParseFormat)

import { cn } from "@/lib"
import { Calendar } from "@/components/ui-compat/calendar"
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui-compat/popover"
import {
  InputGroup,
  InputGroupAddon,
  InputGroupButton,
  InputGroupInput,
} from "@/components/ui-compat/input-group"
import { Input } from "@/components/ui-compat/input"
// Giả định DATE_FORMAT của bạn là "HH:mm DD/MM/YYYY"
import { Spinner } from "@/components/ui-compat/spinner"
import AppHugeIcon from "@/components/general/app-huge-icon"
import {
  floatingLabelClass,
  inputFieldClass,
  inputStartAddonClass,
  inputValueClass,
  inputWrapFieldClass,
} from "./app-input"
import { FloatingFieldOutline } from "./floating-field-outline"
import { FormControllerField } from "./form-field"
import { m } from "@/lib/i18n"
import { DATE_FORMAT, DATE_TIME_FORMAT } from "@/lib"

interface Props {
  value?: string | Date | null
  id?: string
  name?: string
  /** ISO là mặc định; date dành cho contract chỉ nhận ngày YYYY-MM-DD. */
  valueMode?: "iso" | "date"
  "aria-describedby"?: string
  isLoading?: boolean
  placeholder?: string
  label?: string
  error?: string
  invalid?: boolean
  required?: boolean
  disabled?: boolean
  isTime?: boolean
  onChange?: (value: string | null) => void
  onSubmit?: (value: string | null) => void
  onBlur?: () => void
}

export const InputDatePicker = React.forwardRef<HTMLInputElement, Props>(
  (
    {
      value,
      id,
      name,
      valueMode = "iso",
      "aria-describedby": describedBy,
      onChange,
      onBlur,
      placeholder,
      label,
      error,
      invalid,
      required,
      disabled,
      isTime,
      isLoading = false,
      onSubmit,
    },
    ref
  ) => {
    const generatedId = React.useId()
    const inputId = id ?? generatedId
    const floatingLabel =
      label ?? placeholder ?? m["table.dateFilter.selectDate"]()
    const [blurred, setBlurred] = React.useState(false)
    const [open, setOpen] = React.useState(false)
    const [draft, setDraft] = React.useState<{
      source: Props["value"]
      format: string
      text: string
    } | null>(null)

    const format = isTime ? DATE_TIME_FORMAT : DATE_FORMAT

    // Chuyển đổi value sang Dayjs object
    const dayjsValue = React.useMemo(() => {
      if (!value) return null
      const d =
        valueMode === "date" &&
        typeof value === "string" &&
        !/^\d{4}-\d{2}-\d{2}T/.test(value)
          ? dayjs(value, isTime ? DATE_TIME_FORMAT : "YYYY-MM-DD", true)
          : dayjs(value)
      return d.isValid() ? d : null
    }, [value, valueMode, isTime])

    // Draft gắn với giá trị nguồn; đổi từ bên ngoài thì dùng giá trị mới ngay.
    const formattedValue = dayjsValue
      ? dayjsValue.format(format)
      : valueMode === "date" && typeof value === "string"
        ? value
        : ""
    const inputValue =
      draft && draft.source === value && draft.format === format
        ? draft.text
        : formattedValue

    const notify = onSubmit ?? onChange
    const serialize = (date: dayjs.Dayjs) =>
      valueMode === "date" && !isTime
        ? date.format("YYYY-MM-DD")
        : date.toISOString()
    const parsedInput = dayjs(inputValue, format, true)
    const invalidInput = inputValue.trim() !== "" && !parsedInput.isValid()
    const isInvalid =
      invalid || !!error || (valueMode === "date" && invalidInput)
    const shownError =
      error ||
      (valueMode === "date" && blurred && invalidInput && !invalid
        ? m["common.datePickerInvalid"]()
        : undefined)
    const handleSubmit = (text = inputValue) => {
      if (text.trim() === "") {
        notify?.(null)
        return
      }
      const parsed = dayjs(text, format, true)
      if (parsed.isValid()) notify?.(serialize(parsed))
      else notify?.(valueMode === "date" ? text : null)
    }

    // Xử lý khi chọn giờ trong Popover
    const handleTimeChange = (e: React.ChangeEvent<HTMLInputElement>) => {
      const time = e.target.value

      if (!time) return

      const [hours, minutes] = time.split(":").map(Number)

      // Nếu đã có ngày thì giữ ngày đổi giờ, nếu chưa có thì lấy ngày hôm nay kèm giờ mới
      const newDate = (dayjsValue || dayjs())
        .hour(hours)
        .minute(minutes)
        .second(0)

      setDraft(null)
      notify?.(serialize(newDate))
    }

    return (
      <div className="grid gap-2">
        <InputGroup
          data-calendar-open={open || undefined}
          className={cn(
            inputFieldClass,
            inputWrapFieldClass,
            "border-transparent bg-card has-[[data-slot=input-group-control]:focus-visible]:border-transparent has-[[data-slot=input-group-control]:focus-visible]:ring-0 has-[[data-slot][aria-invalid=true]]:border-transparent has-[[data-slot][aria-invalid=true]]:ring-0"
          )}
        >
          <FloatingFieldOutline
            label={
              <>
                {floatingLabel}
                {required ? <span className="ml-0.5">*</span> : null}
              </>
            }
            insetClassName="w-3"
            className="group-focus-within/input-group:border-ring group-has-[[aria-invalid=true]]/input-group:border-destructive group-data-[calendar-open]/input-group:border-ring"
            ringClassName="group-focus-within/input-group:opacity-100 group-data-[calendar-open]/input-group:opacity-100 group-has-[[aria-invalid=true]]/input-group:border-destructive/20 group-has-[[aria-invalid=true]]/input-group:opacity-100 dark:group-has-[[aria-invalid=true]]/input-group:border-destructive/40"
            notchClassName="group-has-[input:is(:not(:placeholder-shown),:-webkit-autofill)]/input-group:max-w-[calc(100%-3rem)] group-has-[input:is(:not(:placeholder-shown),:-webkit-autofill)]/input-group:border-t-transparent group-focus-within/input-group:max-w-[calc(100%-3rem)] group-focus-within/input-group:border-t-transparent group-data-[calendar-open]/input-group:max-w-[calc(100%-3rem)] group-data-[calendar-open]/input-group:border-t-transparent"
          />
          <Popover open={open} onOpenChange={setOpen}>
            <InputGroupAddon
              className={cn(inputStartAddonClass, "pl-2 has-[>button]:ml-0")}
            >
              <PopoverTrigger asChild>
                <InputGroupButton
                  type="button"
                  size="icon-sm"
                  className="size-6 p-1"
                  aria-label={m["table.dateFilter.selectDate"]()}
                  disabled={disabled || isLoading}
                >
                  {isLoading ? (
                    <Spinner className="size-4 text-primary" />
                  ) : (
                    <AppHugeIcon
                      icon="Calendar01Icon"
                      className="size-4 text-primary"
                    />
                  )}
                </InputGroupButton>
              </PopoverTrigger>
            </InputGroupAddon>
            <PopoverContent className="z-100 w-auto p-0" align="start">
              {/* Phần chọn Ngày */}
              <Calendar
                mode="single"
                selected={dayjsValue?.toDate()}
                defaultMonth={dayjsValue?.toDate()}
                onSelect={(newDate) => {
                  if (newDate) {
                    let finalDate = dayjs(newDate)

                    // Giữ lại giờ/phút cũ nếu đã có
                    if (dayjsValue) {
                      finalDate = finalDate
                        .hour(dayjsValue.hour())
                        .minute(dayjsValue.minute())
                    } else {
                      // Nếu chọn ngày lần đầu, mặc định là 00:00 (hoặc thay bằng giờ hiện tại tùy ý)
                      finalDate = finalDate.hour(0).minute(0).second(0)
                    }

                    setDraft(null)
                    notify?.(serialize(finalDate))
                    if (valueMode === "date" && !isTime) setOpen(false)
                    // KHÔNG gọi setOpen(false) ở đây nữa để người dùng có thể chọn tiếp giờ
                  }
                }}
              />

              {/* Phần chọn Giờ */}
              {isTime && (
                <div className="flex items-center justify-between gap-4 rounded-b-lg border-t border-border bg-slate-50 p-3 dark:bg-slate-900/50">
                  <div className="flex items-center gap-2 text-sm font-medium text-muted-foreground">
                    <AppHugeIcon
                      icon="Clock01Icon"
                      className="h-4 w-4 text-primary"
                    />
                    <span>Thời gian</span>
                  </div>
                  <Input
                    type="time"
                    value={dayjsValue ? dayjsValue.format("HH:mm") : "00:00"}
                    onChange={handleTimeChange}
                    className={inputFieldClass}
                  />
                </div>
              )}
            </PopoverContent>
          </Popover>
          <div className="contents">
            <InputGroupInput
              ref={ref}
              id={inputId}
              name={name}
              value={inputValue}
              placeholder={placeholder || " "}
              aria-required={required || undefined}
              aria-invalid={isInvalid || undefined}
              aria-describedby={
                [describedBy, shownError ? `${inputId}-date-error` : undefined]
                  .filter(Boolean)
                  .join(" ") || undefined
              }
              onChange={(event) => {
                setDraft({ source: value, format, text: event.target.value })
                if (valueMode === "date") handleSubmit(event.target.value)
              }}
              onKeyDown={(event) => {
                if (event.key === "Enter") {
                  event.preventDefault()
                  setBlurred(true)
                  handleSubmit()
                }
              }}
              onBlur={() => {
                if (valueMode === "date") {
                  setBlurred(true)
                  handleSubmit()
                }
                onBlur?.()
              }}
              disabled={disabled || isLoading}
              className={cn(
                inputValueClass,
                "peer pl-2 placeholder:opacity-0 focus:placeholder:opacity-100",
                floatingLabel === placeholder && "focus:placeholder:opacity-0"
              )}
            />
            <label
              htmlFor={inputId}
              data-slot="floating-label"
              className={cn(
                floatingLabelClass,
                "left-9 text-sm group-focus-within/input-group:top-0 group-focus-within/input-group:left-3 group-focus-within/input-group:text-xs group-focus-within/input-group:font-normal group-focus-within/input-group:text-primary group-data-[calendar-open]/input-group:top-0 group-data-[calendar-open]/input-group:left-3 group-data-[calendar-open]/input-group:text-xs group-data-[calendar-open]/input-group:font-normal group-data-[calendar-open]/input-group:text-primary peer-[:is(:focus,:not(:placeholder-shown),:-webkit-autofill)]:text-xs"
              )}
            >
              {floatingLabel}
              {required ? (
                <span aria-hidden className="ml-0.5 text-destructive">
                  *
                </span>
              ) : null}
            </label>
          </div>
        </InputGroup>
        {shownError && (
          <p
            id={`${inputId}-date-error`}
            className="mt-1 text-xs text-destructive"
          >
            {shownError}
          </p>
        )}
      </div>
    )
  }
)

InputDatePicker.displayName = "InputDatePicker"

/** React Hook Form giữ lỗi ở FormControllerField; label nổi nằm trong picker. */
interface InputDatePickerFieldProps<T extends FieldValues> extends Omit<
  Props,
  "name" | "value" | "onChange" | "onSubmit" | "onBlur" | "error" | "invalid"
> {
  name: FieldPath<T>
  control: Control<T>
}

export function InputDatePickerField<T extends FieldValues>({
  name,
  control,
  id,
  ...props
}: InputDatePickerFieldProps<T>) {
  const generatedId = React.useId()
  const inputId = id ?? generatedId
  return (
    <FormControllerField name={name} control={control} inputId={inputId}>
      {({ field, fieldState }) => (
        <InputDatePicker
          {...props}
          ref={field.ref}
          id={inputId}
          name={field.name}
          value={field.value ?? null}
          onSubmit={(value) => field.onChange(value ?? "")}
          onBlur={field.onBlur}
          invalid={fieldState.invalid}
          aria-describedby={fieldState.invalid ? `${inputId}-error` : undefined}
        />
      )}
    </FormControllerField>
  )
}
