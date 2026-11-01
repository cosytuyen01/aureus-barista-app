import {
  useEffect,
  useId,
  useState,
  type CSSProperties,
  type KeyboardEvent,
  type ReactNode,
} from "react"

import { Input } from "@/components/ui/input"
import { Slider } from "@/components/ui/slider"
import { useLocale } from "@/lib/i18n/locale"
import { cn } from "@/lib/utils"
import { m } from "@/lib/i18n/messages";

/**
 * Thanh trượt dùng chung (độ ẩm, tỷ lệ phân bổ, khoảng giá thu mua, chấm điểm
 * chất lượng…). Bọc `ui/slider` bằng API khai báo.
 *
 * - Kiểu value theo hình dạng caller truyền vào: `number` ⇒ nhận `number`,
 *   `number[]` ⇒ nhận `number[]`. Caller không phải tự `Array.isArray`.
 * - `valueDisplay`: `text` (giá trị cạnh nhãn), `tooltip` (bong bóng trên
 *   thumb), `input` (ô số đồng bộ hai chiều — gõ xong Enter/blur mới áp dụng,
 *   tự kẹp vào [min, max] và làm tròn theo `step`).
 * - `marks` đặt theo đúng tâm thumb: Radix kéo thumb vào trong track một nửa
 *   bề rộng ở hai đầu, nên đặt theo `%` thuần sẽ lệch tới 6px. Số ⇒ có nhãn
 *   (qua `formatValue`), `{ value }` không `label` ⇒ chỉ có vạch.
 * - Mỗi thumb được đặt tên qua `aria-labelledby` (nhãn + "giá trị bắt đầu/kết
 *   thúc") và đọc giá trị qua `aria-valuetext` khi `formatValue` trả chuỗi.
 * - Dọc chỉ nhận `valueDisplay` `none`/`text`, không marks/tooltip — ép ở type.
 */

export type AppSliderValue = number | number[]
export type AppSliderValueDisplay = "none" | "text" | "tooltip" | "input"

export interface AppSliderMark {
  value: number
  label?: ReactNode
}

type Slot<T> = ReactNode | ((value: T) => ReactNode)

type AppSliderLayoutProps<T> =
  | {
      orientation?: "horizontal"
      valueDisplay?: AppSliderValueDisplay
      /** Số ⇒ vạch có nhãn; `{ value }` không `label` ⇒ chỉ vạch. */
      marks?: readonly (number | AppSliderMark)[]
      showTicks?: boolean
      /** CSS gradient thay nền track (ẩn phần tô đã chọn). */
      trackGradient?: string
      startContent?: Slot<T>
      endContent?: Slot<T>
    }
  | {
      orientation: "vertical"
      valueDisplay?: "none" | "text"
      marks?: never
      showTicks?: never
      trackGradient?: never
      startContent?: never
      endContent?: never
    }

export type AppSliderProps<T extends AppSliderValue = number> =
  AppSliderLayoutProps<T> & {
    value?: T
    defaultValue?: T
    onValueChange?: (value: T) => void
    /** Bắn khi thả thumb / commit ô nhập — chỗ gọi API thay vì `onValueChange`. */
    onValueCommit?: (value: T) => void
    min?: number
    max?: number
    step?: number
    minStepsBetweenThumbs?: number
    label?: ReactNode
    description?: ReactNode
    formatValue?: (value: number) => ReactNode
    /** Hậu tố sau ô nhập (`valueDisplay="input"`). */
    unit?: ReactNode
    disabled?: boolean
    name?: string
    className?: string
    sliderClassName?: string
    "aria-label"?: string
  }

/** Khớp `size-3` của thumb trong `ui/slider`. */
const THUMB_SIZE_PX = 12

const decimalsOf = (step: number) => {
  const text = String(step)
  const dot = text.indexOf(".")
  return dot === -1 ? 0 : text.length - dot - 1
}

const toValues = (value: AppSliderValue | undefined, fallback: number) => {
  if (value === undefined) return [fallback]
  if (Array.isArray(value)) return value.length ? [...value] : [fallback]
  return [value]
}

/** Vị trí tâm thumb theo cùng công thức bù biên của Radix. */
const thumbCenter = (percent: number) =>
  `calc(${percent}% + ${(THUMB_SIZE_PX / 2) * (1 - percent / 50)}px)`

function SliderNumberInput({
  value,
  decimals,
  step,
  widthCh,
  locale,
  disabled,
  labelledBy,
  label,
  onCommit,
}: {
  value: number
  decimals: number
  step: number
  /** Số ký tự của giá trị dài nhất — ô rộng vừa đủ, không nhảy khi gõ. */
  widthCh: number
  locale: string
  disabled: boolean
  labelledBy?: string
  label?: string
  onCommit: (value: number) => void
}) {
  const [draft, setDraft] = useState<string | null>(null)
  const display = value
    .toFixed(decimals)
    .replace(".", locale === "vi" ? "," : ".")

  const commit = () => {
    if (draft === null) return
    const parsed = Number(draft.trim().replace(",", "."))
    if (draft.trim() !== "" && Number.isFinite(parsed)) onCommit(parsed)
    setDraft(null)
  }

  const onKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    if (event.key === "Enter") {
      event.preventDefault()
      commit()
    } else if (event.key === "Escape") {
      setDraft(null)
    } else if (event.key === "ArrowUp" || event.key === "ArrowDown") {
      event.preventDefault()
      setDraft(null)
      onCommit(value + (event.key === "ArrowUp" ? step : -step))
    }
  }

  return (
    <Input
      type="text"
      inputMode="decimal"
      value={draft ?? display}
      disabled={disabled}
      aria-labelledby={labelledBy}
      aria-label={labelledBy ? undefined : label}
      onFocus={(event) => {
        setDraft(display)
        event.currentTarget.select()
      }}
      onChange={(event) => setDraft(event.target.value)}
      onBlur={commit}
      onKeyDown={onKeyDown}
      style={{ width: `max(4rem, calc(${widthCh}ch + 1.5rem))` }}
      className="h-7 text-center tabular-nums"
    />
  )
}

export function AppSlider<T extends AppSliderValue = number>(
  props: AppSliderProps<T>
) {
  const {
    value,
    defaultValue,
    onValueChange,
    onValueCommit,
    min = 0,
    max = 100,
    step = 1,
    minStepsBetweenThumbs = 0,
    orientation = "horizontal",
    valueDisplay = "none",
    marks,
    showTicks = false,
    trackGradient,
    startContent,
    endContent,
    label,
    description,
    formatValue,
    unit,
    disabled = false,
    name,
    className,
    sliderClassName,
    "aria-label": ariaLabel,
  } = props

  const baseId = useId()
  const locale = useLocale()
  const validRange = max > min && step > 0
  const safeStep = step > 0 ? step : 1
  const safeMax = validRange ? max : min + safeStep

  useEffect(() => {
    if (!validRange) {
      console.error("[AppSlider] invalid range — slider rendered disabled", {
        min,
        max,
        step,
      })
    }
  }, [validRange, min, max, step])

  const isArrayShape = Array.isArray(value ?? defaultValue)
  const isControlled = value !== undefined
  const [uncontrolled, setUncontrolled] = useState(() =>
    toValues(defaultValue, min)
  )
  const values = (isControlled ? toValues(value, min) : uncontrolled).map((v) =>
    Math.min(safeMax, Math.max(min, v))
  )

  const decimals = decimalsOf(safeStep)
  const inputWidthCh = Math.max(
    ...[min, safeMax].map((v) => v.toFixed(decimals).length)
  )
  const numberFormat = new Intl.NumberFormat(
    locale === "vi" ? "vi-VN" : "en-US",
    {
      maximumFractionDigits: decimals,
    }
  )
  const format = (v: number): ReactNode =>
    formatValue ? formatValue(v) : numberFormat.format(v)
  const valueText = (v: number) => {
    const formatted = format(v)
    return typeof formatted === "string" || typeof formatted === "number"
      ? String(formatted)
      : undefined
  }
  const percentOf = (v: number) => ((v - min) / (safeMax - min)) * 100

  const shape = (next: number[]) => (isArrayShape ? next : next[0]) as T
  const emitChange = (next: number[]) => {
    if (!isControlled) setUncontrolled(next)
    onValueChange?.(shape(next))
  }

  const commitFromInput = (index: number, raw: number) => {
    const gap = minStepsBetweenThumbs * safeStep
    const lower = index > 0 ? values[index - 1] + gap : min
    const upper = index < values.length - 1 ? values[index + 1] - gap : safeMax
    const clamped = Math.min(upper, Math.max(lower, raw))
    const snapped = min + Math.round((clamped - min) / safeStep) * safeStep
    const next = [...values]
    next[index] = Number(
      Math.min(upper, Math.max(lower, snapped)).toFixed(decimals)
    )
    if (next[index] === values[index]) return
    emitChange(next)
    onValueCommit?.(shape(next))
  }

  const labelId = `${baseId}-label`
  const descriptionId = `${baseId}-description`
  const thumbNameId = (index: number) => `${baseId}-thumb-${index}`
  const thumbName = (index: number) =>
    values.length === 1
      ? null
      : values.length === 2
        ? index === 0
          ? m["common.slider.rangeStart"]()
          : m["common.slider.rangeEnd"]()
        : m["common.slider.thumb"]({ n: index + 1 })
  const labelledBy = (index: number) =>
    label
      ? [labelId, values.length > 1 ? thumbNameId(index) : null]
          .filter(Boolean)
          .join(" ")
      : undefined
  const fallbackLabel = (index: number) =>
    label
      ? undefined
      : [ariaLabel, thumbName(index)].filter(Boolean).join(" – ") || undefined

  const vertical = orientation === "vertical"
  const renderSlot = (slot: Slot<T> | undefined) =>
    typeof slot === "function" ? slot(shape(values)) : slot

  const joinedValues = values.map((v, index) => (
    <span key={index}>
      {index > 0 && (
        <span className="px-1 text-muted-foreground/60">
          {values.length === 2 ? "–" : "·"}
        </span>
      )}
      {format(v)}
    </span>
  ))

  const header = (label ||
    valueDisplay === "text" ||
    valueDisplay === "input") && (
    <div className="flex min-h-7 items-center justify-between gap-3">
      {label ? (
        <span
          id={labelId}
          className="text-sm leading-5 font-medium tracking-tight"
        >
          {label}
        </span>
      ) : (
        <span />
      )}
      {valueDisplay === "text" && (
        <span
          aria-hidden
          className="text-xs font-medium whitespace-nowrap text-muted-foreground tabular-nums"
        >
          {joinedValues}
        </span>
      )}
      {valueDisplay === "input" && (
        <div className="flex items-center gap-1.5">
          {values.map((v, index) => (
            <span key={index} className="flex items-center gap-1.5">
              {index > 0 && (
                <span className="text-xs text-muted-foreground">–</span>
              )}
              <SliderNumberInput
                value={v}
                decimals={decimals}
                step={safeStep}
                widthCh={inputWidthCh}
                locale={locale}
                disabled={disabled || !validRange}
                labelledBy={labelledBy(index)}
                label={fallbackLabel(index)}
                onCommit={(next) => commitFromInput(index, next)}
              />
            </span>
          ))}
          {unit && (
            <span className="text-xs text-muted-foreground">{unit}</span>
          )}
        </div>
      )}
    </div>
  )

  const slider = (
    <Slider
      value={values}
      onValueChange={emitChange}
      onValueCommit={(next) => onValueCommit?.(shape(next))}
      min={min}
      max={safeMax}
      step={safeStep}
      minStepsBetweenThumbs={minStepsBetweenThumbs}
      orientation={orientation}
      disabled={disabled || !validRange}
      name={name}
      getThumbProps={(index) => ({
        "aria-labelledby": labelledBy(index),
        "aria-label": fallbackLabel(index),
        "aria-describedby": description ? descriptionId : undefined,
        "aria-valuetext":
          values[index] === undefined ? undefined : valueText(values[index]),
      })}
      style={
        trackGradient
          ? ({ "--app-slider-track": trackGradient } as CSSProperties)
          : undefined
      }
      className={cn(
        vertical && "flex-1 data-vertical:min-h-0",
        trackGradient &&
          "[&_[data-slot=slider-range]]:bg-transparent [&_[data-slot=slider-track]]:h-2! [&_[data-slot=slider-track]]:[background:var(--app-slider-track)]",
        sliderClassName
      )}
    />
  )

  const thumbNames =
    values.length > 1 &&
    values.map((_, index) => (
      <span key={index} id={thumbNameId(index)} hidden>
        {thumbName(index)}
      </span>
    ))

  const descriptionNode = description && (
    <p
      id={descriptionId}
      className="-mt-1 text-xs leading-5 text-muted-foreground"
    >
      {description}
    </p>
  )

  if (vertical) {
    return (
      <div className={cn("flex h-40 flex-col items-center gap-2", className)}>
        {header}
        {descriptionNode}
        {slider}
        {thumbNames}
      </div>
    )
  }

  const normalizedMarks = (marks ?? [])
    .map((mark) =>
      typeof mark === "number" ? { value: mark, label: format(mark) } : mark
    )
    .filter((mark) => mark.value >= min && mark.value <= safeMax)
  const hasMarkLabels = normalizedMarks.some((mark) => mark.label != null)
  const isActive = (markValue: number) =>
    values.length > 1
      ? markValue >= values[0] && markValue <= values[values.length - 1]
      : markValue <= values[0]

  return (
    <div className={cn("flex w-full flex-col gap-2.5", className)}>
      {header}
      {descriptionNode}
      <div className="flex items-center gap-3">
        {startContent !== undefined && (
          <div className="shrink-0">{renderSlot(startContent)}</div>
        )}
        <div
          className={cn(
            "relative min-w-0 flex-1",
            valueDisplay === "tooltip" && "pt-8"
          )}
        >
          {valueDisplay === "tooltip" &&
            values.map((v, index) => (
              <span
                key={index}
                aria-hidden
                className="pointer-events-none absolute top-0 -translate-x-1/2 rounded-md bg-foreground px-1.5 py-0.5 text-[0.6875rem] leading-4 font-semibold whitespace-nowrap text-background tabular-nums"
                style={{ left: thumbCenter(percentOf(v)) }}
              >
                {format(v)}
                <span className="absolute -bottom-1 left-1/2 size-2 -translate-x-1/2 rotate-45 bg-foreground" />
              </span>
            ))}
          {slider}
          {normalizedMarks.length > 0 && (
            <div
              aria-hidden
              className={cn(
                "relative mt-2",
                showTicks && hasMarkLabels ? "h-7" : showTicks ? "h-2" : "h-4"
              )}
            >
              {normalizedMarks.map((mark) => {
                // Không có vạch thì nhãn đầu/cuối canh mép track thay vì canh tâm,
                // để không tràn ra ngoài khung hẹp.
                const edge = showTicks
                  ? null
                  : mark.value === min
                    ? "start"
                    : mark.value === safeMax
                      ? "end"
                      : null
                return (
                  <span
                    key={mark.value}
                    className={cn(
                      "absolute top-0 flex flex-col gap-1",
                      edge === "start"
                        ? "items-start"
                        : edge === "end"
                          ? "items-end"
                          : "-translate-x-1/2 items-center"
                    )}
                    style={
                      edge === "start"
                        ? { insetInlineStart: 0 }
                        : edge === "end"
                          ? { insetInlineEnd: 0 }
                          : { left: thumbCenter(percentOf(mark.value)) }
                    }
                  >
                    {showTicks && (
                      <span
                        className={cn(
                          "w-px rounded-full transition-colors duration-150",
                          mark.label != null ? "h-1.5" : "h-1",
                          isActive(mark.value)
                            ? "bg-primary"
                            : "bg-muted-foreground/50"
                        )}
                      />
                    )}
                    {mark.label != null && (
                      <span className="text-xs leading-4 font-medium whitespace-nowrap text-muted-foreground tabular-nums">
                        {mark.label}
                      </span>
                    )}
                  </span>
                )
              })}
            </div>
          )}
        </div>
        {endContent !== undefined && (
          <div className="shrink-0">{renderSlot(endContent)}</div>
        )}
      </div>
      {thumbNames}
    </div>
  )
}
