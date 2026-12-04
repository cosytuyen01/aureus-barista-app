/**
 * Bộ chọn KHOẢNG NGÀY (from → to).
 *
 * Cố ý chỉ có đúng một luồng: chọn theo ngày, luôn là khoảng. Bản trước hỗ trợ
 * 4 toán tử (is/before/after/between) × 5 chu kỳ (day/month/quarter/half-year/
 * year) nhưng sản phẩm chỉ dùng day+between — phần còn lại là code chết kèm
 * hai hàng tab gây nhiễu, nên đã bỏ hẳn.
 *
 * Chuỗi hiển thị đi qua ba tầng (prop → context → tiếng Anh nhúng sẵn), xem
 * `@/lib/date-selector/localization`. Component này KHÔNG biết gì về
 * `@/lib/i18n`.
 */

import type { ChangeEvent, ComponentProps } from "react"
import { useCallback, useMemo, useState } from "react"
import { addMonths, isBefore, isSameMonth, parse, subMonths } from "date-fns"
import type { DateRange, DayButton } from "react-day-picker"

import { useIsMobile } from "@/hooks/use-mobile"
import { cn } from "@/lib/utils"
import { Button } from "@/components/ui-compat/button"
import { Calendar, CalendarDayButton } from "@/components/ui-compat/calendar"
import { Input } from "@/components/ui-compat/input"
import {
  formatDateSelectorDate,
  useDateSelectorLocalization,
  type DateSelectorLocalizationOverrides,
} from "@/lib/date-selector/localization"
import AppHugeIcon from "../general/app-huge-icon"
import { inputFieldClass } from "../data-entry/app-input"

// ─── Kiểu ────────────────────────────────────────────────────────────────────

export interface DateSelectorValue {
  startDate?: Date
  endDate?: Date
}

/** Chuỗi rỗng khi chưa chọn gì, `"01/01/2026 – 05/01/2026"` khi đã chọn đủ. */
function formatDateValue(
  value: DateSelectorValue | undefined,
  locale?: string
): string {
  if (!value?.startDate) return ""

  const start = formatDateSelectorDate(value.startDate, locale)
  if (!value.endDate) return start

  return `${start} – ${formatDateSelectorDate(value.endDate, locale)}`
}

// ─── Parse chuỗi gõ tay ──────────────────────────────────────────────────────

const FALLBACK_PARSE_FORMATS = [
  "yyyy-MM-dd",
  "dd/MM/yyyy",
  "MM/dd/yyyy",
  "dd-MM-yyyy",
  "MM-dd-yyyy",
]

/**
 * Định dạng ưu tiên đứng đầu theo `dateLocale`, để ngày mơ hồ kiểu "03/04/2026"
 * hiểu theo đúng thứ tự ngày/tháng người dùng đang quen — vi đọc dd/MM,
 * còn lại đọc MM/dd (khớp `formatDateSelectorDate` đang hiển thị).
 */
function buildParseFormats(locale: string): string[] {
  const preferred = locale.startsWith("vi") ? "dd/MM/yyyy" : "MM/dd/yyyy"
  return [preferred, ...FALLBACK_PARSE_FORMATS.filter((f) => f !== preferred)]
}

function parseSingleDate(text: string, formats: string[]): Date | undefined {
  const trimmed = text.trim()
  if (!trimmed) return undefined

  for (const dateFormat of formats) {
    const parsed = parse(trimmed, dateFormat, new Date())
    if (!isNaN(parsed.getTime())) return parsed
  }
  return undefined
}

/**
 * Gõ một ngày → đặt làm mốc đầu, y hệt click lần đầu trên lịch. Gõ hai ngày
 * cách nhau bằng gạch ngang (khớp định dạng `formatDateValue` đang hiển thị,
 * nên copy chuỗi hiển thị ra sửa rồi dán lại vẫn parse được) → đặt cả khoảng,
 * tự sắp lại thứ tự nếu gõ ngược.
 */
function parseInputText(
  text: string,
  locale: string
): DateSelectorValue | null {
  const trimmed = text.trim()
  if (!trimmed) return null

  const formats = buildParseFormats(locale)
  const parts = trimmed.split(/\s*[–-]\s*/)

  if (parts.length === 2) {
    const a = parseSingleDate(parts[0], formats)
    const b = parseSingleDate(parts[1], formats)
    if (a && b) {
      return isBefore(b, a)
        ? { startDate: b, endDate: a }
        : { startDate: a, endDate: b }
    }
  }

  const single = parseSingleDate(trimmed, formats)
  if (single) return { startDate: single, endDate: undefined }

  return null
}

// ─── State ───────────────────────────────────────────────────────────────────

interface UseDateSelectorOptions {
  value?: DateSelectorValue
  onChange?: (value: DateSelectorValue) => void
}

function useDateSelector({ value, onChange }: UseDateSelectorOptions) {
  const [calendarMonth, setCalendarMonth] = useState(
    value?.startDate ?? new Date()
  )
  const [hoverDate, setHoverDate] = useState<Date | undefined>()

  const startDate = value?.startDate
  const endDate = value?.endDate

  const clearSelection = useCallback(() => {
    onChange?.({ startDate: undefined, endDate: undefined })
  }, [onChange])

  /**
   * Click thứ nhất đặt mốc đầu, click thứ hai đóng khoảng. Click vào ngày
   * trước mốc đầu thì đảo chỗ thay vì bỏ qua, để không bắt người dùng phải
   * đoán đúng thứ tự.
   */
  const handleDayClick = useCallback(
    (day: Date) => {
      if (!startDate || (startDate && endDate)) {
        onChange?.({ startDate: day, endDate: undefined })
        return
      }

      onChange?.(
        isBefore(day, startDate)
          ? { startDate: day, endDate: startDate }
          : { startDate, endDate: day }
      )
    },
    [startDate, endDate, onChange]
  )

  return {
    startDate,
    endDate,
    calendarMonth,
    hoverDate,
    setCalendarMonth,
    setHoverDate,
    clearSelection,
    handleDayClick,
  }
}

// ─── Điều hướng tháng ────────────────────────────────────────────────────────

interface DateSelectorNavProps {
  calendarMonth: Date
  onMonthChange: (date: Date) => void
  labels: {
    today: string
    previousMonth: string
    nextMonth: string
  }
}

function DateSelectorNav({
  calendarMonth,
  onMonthChange,
  labels,
}: DateSelectorNavProps) {
  const today = new Date()
  // Nút "về hôm nay" chỉ có nghĩa khi đang đứng ở tháng khác; hướng mũi tên
  // cho biết phải đi lùi hay tiến để về.
  const showTodayButton = !isSameMonth(calendarMonth, today)
  const isFuture = calendarMonth > today

  return (
    <div className="flex shrink-0 items-center gap-1">
      {showTodayButton && (
        <Button
          variant="ghost"
          className="size-9"
          onClick={() => onMonthChange(new Date())}
          title={labels.today}
          aria-label={labels.today}
        >
          {isFuture ? (
            <AppHugeIcon icon="ArrowTurnUpIcon" className="size-4" />
          ) : (
            <AppHugeIcon icon="ArrowTurnUpIcon" className="size-4 rotate-180" />
          )}
        </Button>
      )}
      <Button
        variant="outline"
        size="icon-lg"
        onClick={() => onMonthChange(subMonths(calendarMonth, 1))}
        aria-label={labels.previousMonth}
      >
        <AppHugeIcon icon="ArrowLeft01Icon" />
      </Button>
      <Button
        variant="outline"
        size="icon-lg"
        onClick={() => onMonthChange(addMonths(calendarMonth, 1))}
        aria-label={labels.nextMonth}
      >
        <AppHugeIcon icon="ArrowRight01Icon" />
      </Button>
    </div>
  )
}

// ─── Lịch ────────────────────────────────────────────────────────────────────

interface DateSelectorDayPickerProps {
  currentMonth: Date
  startDate?: Date
  endDate?: Date
  onDayClick: (day: Date) => void
  onDayHover: (day: Date | undefined) => void
  hoverDate?: Date
  showTwoMonths: boolean
  weekStartsOn?: 0 | 1 | 2 | 3 | 4 | 5 | 6
  dateLocale: string
  className?: string
}

function DateSelectorDayPicker({
  currentMonth,
  startDate,
  endDate,
  onDayClick,
  onDayHover,
  hoverDate,
  showTwoMonths,
  weekStartsOn,
  dateLocale,
  className,
}: DateSelectorDayPickerProps) {
  const isMobile = useIsMobile()

  // Khi mới chọn mốc đầu, lấy ngày đang hover làm mốc cuối tạm để người dùng
  // thấy trước khoảng sẽ chọn.
  const previewEnd = endDate ?? hoverDate ?? startDate
  const selected: DateRange | undefined =
    startDate && previewEnd
      ? isBefore(previewEnd, startDate)
        ? { from: previewEnd, to: startDate }
        : { from: startDate, to: previewEnd }
      : undefined

  const handleSelect = (_range: DateRange | undefined, clicked: Date) => {
    // Dùng ngày thực sự được click, không suy ra từ khoảng thư viện tính lại.
    onDayHover(undefined)
    onDayClick(clicked)
  }

  const CustomDayButton = useCallback(
    (props: ComponentProps<typeof DayButton>) => (
      <CalendarDayButton
        {...props}
        className={cn(
          props.className,
          props.modifiers.today &&
            "font-semibold ring-1 ring-inset ring-primary/60",
          props.modifiers.today &&
            !props.modifiers.range_start &&
            !props.modifiers.range_end &&
            "bg-primary/20 text-primary hover:bg-primary/30 data-[range-middle=true]:bg-primary/20 data-[range-middle=true]:text-primary"
        )}
        onMouseEnter={() => onDayHover(props.day?.date)}
        onMouseLeave={() => onDayHover(undefined)}
      />
    ),
    [onDayHover]
  )

  // Tên tháng/thứ sinh từ `Intl` theo `dateLocale` thay vì mảng chuỗi tự khai
  // — bớt được một bộ từ điển phải bảo trì song song.
  //
  // `weekday: "short"` ra "Th 2", "Th 3"... ở vi-VN — có khoảng trắng nên rớt
  // dòng trong ô lịch hẹp (2 tháng cạnh nhau). `"narrow"` ở vi-VN lại ra đúng
  // quy ước rút gọn quen thuộc "CN, T2, T3...T7"; nhưng `"narrow"` ở en-US thì
  // mơ hồ ("S,M,T,W,T,F,S" — Tue/Thu và Sat/Sun trùng chữ cái). Nên chọn style
  // theo locale thay vì dùng chung một style cho mọi ngôn ngữ.
  const formatters = useMemo(() => {
    const weekdayStyle: Intl.DateTimeFormatOptions["weekday"] =
      dateLocale.startsWith("vi") ? "narrow" : "short"

    return {
      formatWeekdayName: (date: Date) =>
        new Intl.DateTimeFormat(dateLocale, { weekday: weekdayStyle }).format(
          date
        ),
      formatCaption: (date: Date) => {
        const caption = new Intl.DateTimeFormat(dateLocale, {
          month: "long",
          year: "numeric",
        }).format(date)
        return caption.charAt(0).toLocaleUpperCase(dateLocale) + caption.slice(1)
      },
    }
  }, [dateLocale])

  return (
    <div className={cn("flex w-full items-center justify-between", className)}>
      <Calendar
        month={currentMonth}
        mode="range"
        selected={selected}
        onSelect={handleSelect}
        numberOfMonths={isMobile ? 1 : showTwoMonths ? 2 : 1}
        showOutsideDays
        weekStartsOn={weekStartsOn}
        formatters={formatters}
        className="w-full shrink-0 p-0"
        classNames={{
          months: "flex flex-wrap items-start justify-between gap-5 w-full",
          month: "flex flex-col items-center min-w-0 flex-1",
          nav: "hidden",
        }}
        components={{ DayButton: CustomDayButton }}
      />
    </div>
  )
}

// ─── Component chính ─────────────────────────────────────────────────────────

export interface DateSelectorProps {
  value?: DateSelectorValue
  onChange?: (value: DateSelectorValue) => void
  showTwoMonths?: boolean
  weekStartsOn?: 0 | 1 | 2 | 3 | 4 | 5 | 6
  localization?: DateSelectorLocalizationOverrides
  className?: string
}

export function DateSelector({
  value,
  onChange,
  showTwoMonths = true,
  weekStartsOn,
  localization,
  className,
}: DateSelectorProps) {
  const loc = useDateSelectorLocalization(localization)

  const {
    startDate,
    endDate,
    calendarMonth,
    hoverDate,
    setCalendarMonth,
    setHoverDate,
    clearSelection,
    handleDayClick,
  } = useDateSelector({ value, onChange })

  const displayValue = formatDateValue({ startDate, endDate }, loc.dateLocale)

  // Gõ tay là kênh thứ hai song song với click lịch — `inputValue` chỉ lệch
  // khỏi `displayValue` trong lúc đang gõ (focus), ngoài ra luôn đồng bộ theo.
  //
  // Đồng bộ ngay trong lúc render (so với `syncedDisplayValue` đã thấy lần
  // trước) thay vì qua `useEffect`, để tránh thêm một nhịp render thừa mỗi khi
  // `displayValue` đổi từ click lịch hay clear.
  const [inputValue, setInputValue] = useState(displayValue)
  const [isInputFocused, setIsInputFocused] = useState(false)
  const [syncedDisplayValue, setSyncedDisplayValue] = useState(displayValue)

  if (displayValue !== syncedDisplayValue && !isInputFocused) {
    setSyncedDisplayValue(displayValue)
    setInputValue(displayValue)
  }

  const handleInputChange = useCallback(
    (event: ChangeEvent<HTMLInputElement>) => {
      const text = event.target.value
      setInputValue(text)

      const parsed = parseInputText(text, loc.dateLocale)
      if (parsed) onChange?.(parsed)
    },
    [loc.dateLocale, onChange]
  )

  const handleInputBlur = useCallback(() => {
    setIsInputFocused(false)
    // Gõ dở/không hợp lệ lúc rời ô → quay lại chuỗi khớp giá trị thật, không
    // để lại text rác không phản ánh đúng lựa chọn hiện có.
    if (!parseInputText(inputValue, loc.dateLocale)) {
      setInputValue(displayValue)
    }
  }, [inputValue, displayValue, loc.dateLocale])

  return (
    <div className={cn("w-full space-y-4 sm:w-[470px]", className)}>
      {/* Ô hiển thị + điều hướng tháng nằm chung một hàng */}
      <div className="flex items-center gap-2">
        <div className="relative flex-1">
          <Input
            type="text"
            value={inputValue}
            placeholder={loc.selector.placeholder}
            onFocus={() => setIsInputFocused(true)}
            onBlur={handleInputBlur}
            onChange={handleInputChange}
            className={inputFieldClass}
          />
          {displayValue && (
            <button
              type="button"
              onClick={clearSelection}
              aria-label={loc.selector.clear}
              className={cn(
                "absolute end-2.5 top-1/2 size-4 -translate-y-1/2 cursor-pointer rounded-xs",
                "opacity-70 transition-opacity hover:opacity-100",
                "ring-offset-background focus:ring-2 focus:ring-ring focus:ring-offset-2 focus:outline-none"
              )}
            >
              <AppHugeIcon icon="Cancel01Icon" className="size-4" />
            </button>
          )}
        </div>

        <DateSelectorNav
          calendarMonth={calendarMonth}
          onMonthChange={setCalendarMonth}
          labels={loc.selector}
        />
      </div>

      <div className="w-full pb-1">
        <DateSelectorDayPicker
          currentMonth={calendarMonth}
          startDate={startDate}
          endDate={endDate}
          onDayClick={handleDayClick}
          onDayHover={setHoverDate}
          hoverDate={hoverDate}
          showTwoMonths={showTwoMonths}
          weekStartsOn={weekStartsOn}
          dateLocale={loc.dateLocale}
        />
      </div>
    </div>
  )
}
