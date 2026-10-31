import * as React from "react"
import { CalendarIcon, Clock } from "lucide-react"
import dayjs from "dayjs"
import customParseFormat from "dayjs/plugin/customParseFormat"

// Kích hoạt plugin để parse được định dạng
dayjs.extend(customParseFormat)

import { cn } from "@/lib"
import { Calendar } from "@/components/ui/calendar"
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
// Giả định DATE_FORMAT của bạn là "HH:mm DD/MM/YYYY"
import { Spinner } from "@/components/ui/spinner"
import { inputFieldClass } from "./app-input"
import { DATE_FORMAT, DATE_TIME_FORMAT } from "@/lib"

interface Props {
  value?: string | Date | null
  isLoading?: boolean
  placeholder?: string
  label?: string
  error?: string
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
      onBlur,
      placeholder,
      label,
      error,
      disabled,
      isTime,
      isLoading = false,
      onSubmit,
    },
    ref
  ) => {
    const [open, setOpen] = React.useState(false)
    const [inputValue, setInputValue] = React.useState("")

    const format = isTime ? DATE_TIME_FORMAT : DATE_FORMAT

    // Chuyển đổi value sang Dayjs object
    const dayjsValue = React.useMemo(() => {
      if (!value) return null
      const d = dayjs(value)
      return d.isValid() ? d : null
    }, [value])

    // Đồng bộ Input khi value thay đổi
    React.useEffect(() => {
      if (dayjsValue) {
        setInputValue(dayjsValue.format(format))
      } else {
        setInputValue("")
      }
      // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [dayjsValue])

    const handleSubmit = () => {
      if (inputValue.trim() === "") {
        onSubmit?.(null)
        return
      }

      const parsed = dayjs(inputValue, format, true)
      if (parsed.isValid()) {
        onSubmit?.(parsed.toISOString())
      } else {
        onSubmit?.(null)
      }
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

      onSubmit?.(newDate.toISOString())
    }

    return (
      <div className="grid gap-2">
        {label && <label className="text-sm font-medium">{label}</label>}

        <div className="relative flex items-center bg-card">
          <Input
            ref={ref}
            value={inputValue}
            placeholder={placeholder || "Chọn ngày giờ"}
            onChange={(e) => setInputValue(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                handleSubmit()
              }
            }}
            onBlur={onBlur}
            disabled={disabled || isLoading}
            className={cn(
              "bg-card pr-10",
              inputFieldClass,
              error && "border-destructive"
            )}
          />

          <Popover open={open} onOpenChange={setOpen}>
            <PopoverTrigger asChild>
              <Button
                variant="ghost"
                size="icon"
                className="absolute right-0 h-full px-3 py-2 hover:bg-transparent"
                disabled={disabled || isLoading}
              >
                {isLoading ? (
                  <Spinner />
                ) : (
                  <CalendarIcon className="h-4 w-4 text-muted-foreground" />
                )}
              </Button>
            </PopoverTrigger>
            <PopoverContent className="w-auto p-0" align="end">
              {/* Phần chọn Ngày */}
              <Calendar
                mode="single"
                selected={dayjsValue?.toDate()}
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

                    onSubmit?.(finalDate.toISOString())
                    // KHÔNG gọi setOpen(false) ở đây nữa để người dùng có thể chọn tiếp giờ
                  }
                }}
              />

              {/* Phần chọn Giờ */}
              {isTime && (
                <div className="flex items-center justify-between gap-4 rounded-b-lg border-t border-border bg-slate-50 p-3 dark:bg-slate-900/50">
                  <div className="flex items-center gap-2 text-sm font-medium text-muted-foreground">
                    <Clock className="h-4 w-4" />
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
        </div>
        {error && <p className="mt-1 text-xs text-destructive">{error}</p>}
      </div>
    )
  }
)

InputDatePicker.displayName = "InputDatePicker"
