/**
 * `AppDateRanges` — chọn khoảng ngày (từ ngày → đến ngày) cho thanh lọc.
 *
 * **Lớp keo cấp app.** Đối ngoại nói chuyện bằng chuỗi `YYYY-MM-DD`
 * (cùng quy ước với URL state và API của toàn app), đối nội quy về `Date`
 * lúc nửa đêm **giờ địa phương** cho `DateSelector`. Không bước nào đi qua
 * `toISOString()` nên không có chuyện lệch một ngày ở UTC+7.
 *
 * **Bản nháp sống trong lúc dialog mở.** Người dùng chọn thoải mái rồi mới
 * bấm "Áp dụng" (commit) hay "Huỷ" (bỏ). Đóng dialog bằng Escape / chạm ra
 * ngoài cũng bỏ bản nháp — lần mở sau nạp lại từ giá trị đang áp dụng.
 *
 * **Trạng thái rỗng hợp lệ.** API cho phép chỉ có `fromDate` hoặc chỉ có
 * `toDate` (khoảng một đầu). Trigger hiển thị rõ từng đầu nào đang có, và nhãn
 * của đầu còn trống thì hiện chữ "Từ ngày"/"Đến ngày" chứ không trống.
 *
 * Usage:
 *   <AppDateRanges
 *     value={{ startDate: filters.fromDate, endDate: filters.toDate }}
 *     onChange={(v) => onFiltersChange({
 *       fromDate: v?.startDate ?? "",
 *       toDate: v?.endDate ?? "",
 *     })}
 *   />
 */

import * as React from "react"

import {
  DateSelector,
  type DateSelectorValue,
} from "@/components/reui/date-selector"
import {
  formatDateSelectorDate,
  useDateSelectorLocalization,
} from "@/lib/date-selector/localization"
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui-compat/dialog"
import { formatDateOnly, parseDateOnly } from "@/lib/date-only"
import { cn } from "@/lib/utils"
import { AppHugeIcon, ButtonApp } from "../general"

/** Hai đầu khoảng, dạng `YYYY-MM-DD`. */
export interface AppDateRangesValue {
  startDate?: string
  endDate?: string
}

export type AppDateRangesProps = {
  value?: AppDateRangesValue
  onChange?: (value: AppDateRangesValue) => void
  disabled?: boolean
  className?: string
  /** Nhãn ngoài nút — dùng cho screen reader và cho form không có `<label>`. */
  /** Thông điệp lỗi hiển thị dưới nút (vd khoảng ngày sai thứ tự). */
  error?: string
}

// ─── Trigger ─────────────────────────────────────────────────────────────────

/** Nút mở và nút xoá khi hover, đồng bộ với source Payment-DIP. */
function AppDateRangesTrigger({
  startLabel,
  endLabel,
  startEmpty,
  endEmpty,
  hasValue,
  triggerLabel,
  clearLabel,
  disabled,
  onClear,
  invalid,
  className,
}: {
  startLabel: string
  endLabel: string
  startEmpty: boolean
  endEmpty: boolean
  hasValue: boolean
  triggerLabel: string
  clearLabel: string
  disabled?: boolean
  onClear: () => void
  invalid: boolean
  className?: string
}) {
  const [isHovered, setIsHovered] = React.useState(false)

  const handleClearAll = (event: React.MouseEvent | React.KeyboardEvent) => {
    event.stopPropagation()
    event.preventDefault()
    onClear()
  }

  return (
    <DialogTrigger asChild>
      <ButtonApp
        type="button"
        variant="outline"
        size="lg"
        disabled={disabled}
        aria-label={triggerLabel}
        aria-invalid={invalid ? true : undefined}
        className={cn(
          "justify-start gap-2 bg-card font-normal hover:bg-card",
          !hasValue && "text-muted-foreground",
          invalid && "border-destructive",
          className
        )}
        onMouseEnter={() => setIsHovered(true)}
        onMouseLeave={() => setIsHovered(false)}
      >
        <span className="inline-flex items-center gap-1.5 text-sm">
          <AppHugeIcon
            icon="Calendar01Icon"
            className="size-3.5 shrink-0 text-primary"
          />
          <span className={cn(startEmpty && "text-muted-foreground")}>
            {startLabel}
          </span>
        </span>

        <span className="text-xs text-muted-foreground">→</span>

        <span className="inline-flex items-center gap-1.5 text-sm">
          <AppHugeIcon
            icon="Calendar01Icon"
            className="size-3.5 shrink-0 text-primary"
          />
          <span className={cn(endEmpty && "text-muted-foreground")}>
            {endLabel}
          </span>
        </span>

        {hasValue && isHovered && !disabled && (
          <span
            role="button"
            tabIndex={-1}
            aria-label={clearLabel}
            onClick={handleClearAll}
            onKeyDown={(event) => {
              if (event.key === "Enter" || event.key === " ") {
                handleClearAll(event)
              }
            }}
            className="ml-auto flex shrink-0 items-center justify-center rounded-sm p-0.5 transition-colors hover:bg-muted-foreground/20"
          >
            <AppHugeIcon
              icon="Cancel01Icon"
              className="size-3.5 text-primary"
            />
          </span>
        )}
      </ButtonApp>
    </DialogTrigger>
  )
}

// ─── Root ────────────────────────────────────────────────────────────────────

export function AppDateRanges({
  value,
  onChange,
  disabled,
  className,
  error,
}: AppDateRangesProps) {
  const loc = useDateSelectorLocalization()

  const [open, setOpen] = React.useState(false)
  /**
   * Bản nháp — chỉ sống trong lúc dialog mở.
   *
   * Nạp lại ngay lúc mở (không qua `useEffect`) để khỏi một nhịp render thừa
   * hiển thị giá trị cũ, và không phải theo dõi `value` làm dependency.
   */
  const [draft, setDraft] = React.useState<DateSelectorValue>({})

  const appliedStart = parseDateOnly(value?.startDate)
  const appliedEnd = parseDateOnly(value?.endDate)

  const handleOpenChange = React.useCallback(
    (next: boolean) => {
      if (next) {
        setDraft({
          startDate: appliedStart ?? undefined,
          endDate: appliedEnd ?? undefined,
        })
      }
      setOpen(next)
    },
    [appliedStart, appliedEnd]
  )

  const startDisplay = formatDateSelectorDate(
    appliedStart ?? undefined,
    loc.dateLocale
  )
  const endDisplay = formatDateSelectorDate(
    appliedEnd ?? undefined,
    loc.dateLocale
  )
  const hasValue = Boolean(startDisplay || endDisplay)

  const handleApply = () => {
    onChange?.({
      startDate: formatDateOnly(draft.startDate) || undefined,
      endDate: formatDateOnly(draft.endDate) || undefined,
    })
    setOpen(false)
  }

  const handleClear = React.useCallback(() => {
    onChange?.({ startDate: undefined, endDate: undefined })
  }, [onChange])

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <AppDateRangesTrigger
        startLabel={startDisplay || loc.range.fromDate}
        endLabel={endDisplay || loc.range.toDate}
        startEmpty={!startDisplay}
        endEmpty={!endDisplay}
        hasValue={hasValue}
        triggerLabel={loc.range.title}
        clearLabel={loc.range.clearAll}
        disabled={disabled}
        invalid={Boolean(error)}
        onClear={handleClear}
        className={className}
      />

      <DialogContent
        className="z-100 max-h-[calc(100dvh-2rem)] overflow-y-auto sm:max-w-lg"
        showCloseButton={false}
        aria-describedby={undefined}
      >
        <DialogHeader>
          <DialogTitle className="text-base font-bold uppercase">
            {loc.range.title}
          </DialogTitle>
        </DialogHeader>

        <DateSelector value={draft} onChange={setDraft} />

        <DialogFooter className="py-2">
          <DialogClose asChild>
            <ButtonApp type="button" variant="outline" size="lg">
              {loc.range.cancel}
            </ButtonApp>
          </DialogClose>
          <ButtonApp
            type="button"
            size="lg"
            onClick={handleApply}
            className="sm:w-30"
          >
            {loc.range.apply}
          </ButtonApp>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
