import { useId, type ReactNode } from "react"
import type { IconSvgElement } from "@hugeicons/react"

import { AppTooltip } from "@/components/data-display/app-tooltip"
import { AppHugeIcon, type IconName } from "@/components/general"
import {
  Frame,
  FrameDescription,
  FrameHeader,
  FramePanel,
  FrameTitle,
} from "@/components/reui/frame"
import {
  Field,
  FieldContent,
  FieldDescription,
  FieldError,
  FieldLabel,
  FieldTitle,
} from "@/components/ui/field"
import { RadioGroup, RadioGroupItem } from "@/components/ui-compat/radio-group"
import { m } from "@/lib/i18n"
import { cn } from "@/lib/utils"

/**
 * Nhóm lựa chọn một-trong-nhiều dùng chung (phương thức thu hoạch, hình thức
 * thanh toán thu mua, phẩm cấp, vai trò xã viên…). Bọc `ui/radio-group` +
 * `ui/field` bằng API khai báo `options[]`.
 *
 * - `variant`: `list` (radio + nhãn), `card` (mỗi lựa chọn một thẻ), `group`
 *   (chung một khung có vạch chia), `tile` (lưới ô, radio góc trên).
 * - Radio luôn được đặt tên bằng `aria-labelledby` (tiêu đề) và mô tả bằng
 *   `aria-describedby`: ở card/tile cả thẻ là `<label>`, nếu để trình duyệt tự
 *   suy tên thì screen reader đọc dính cả mô tả, giá, badge.
 * - Không dùng `<fieldset>`: Radix đã gắn `role="radiogroup"`, bọc thêm
 *   fieldset khiến tên nhóm bị đọc hai lần.
 * - `value={null}` = controlled nhưng chưa chọn gì (khác `undefined` =
 *   uncontrolled).
 */

export type AppRadioGroupVariant = "list" | "card" | "group" | "tile"
export type AppRadioTone =
  "primary" | "success" | "warning" | "info" | "destructive"

export interface AppRadioOption<V extends string = string> {
  value: V
  label: ReactNode
  description?: ReactNode
  icon?: IconName | IconSvgElement
  /** Avatar, logo… — đặt trước nội dung (card/group) hoặc trong ô (tile). */
  media?: ReactNode
  /** Nhãn phụ cạnh tiêu đề — "Khuyên dùng", "Mới"… */
  badge?: ReactNode
  /** Giải thích hiện bằng tooltip qua icon dấu hỏi. */
  hint?: ReactNode
  /** Nội dung sát mép phải dòng tiêu đề (giá, số lượng). */
  trailing?: ReactNode
  disabled?: boolean
  tone?: AppRadioTone
}

export interface AppRadioGroupProps<V extends string = string> {
  options: readonly AppRadioOption<V>[]
  value?: V | null
  defaultValue?: V
  onValueChange?: (value: V) => void
  variant?: AppRadioGroupVariant
  /** Chỉ áp dụng cho `list`. */
  orientation?: "vertical" | "horizontal"
  /** Vị trí radio cho `card`/`group`; `tile` luôn ở góc trên. */
  indicator?: "start" | "end"
  /** Số cột tối đa cho `card`/`tile`, tự giảm theo bề rộng container. */
  columns?: 1 | 2 | 3
  label?: ReactNode
  description?: ReactNode
  /** Có giá trị ⇒ nhóm ở trạng thái lỗi và hiện thông báo dưới nhóm. */
  error?: ReactNode
  invalid?: boolean
  required?: boolean
  disabled?: boolean
  name?: string
  emptyText?: ReactNode
  className?: string
  optionClassName?: string
  "aria-label"?: string
}

const TONE: Record<AppRadioTone, string> = {
  primary: "",
  success:
    "border-success/60 data-checked:border-success data-checked:bg-success dark:data-checked:bg-success group-has-[:focus-visible]/field-label:data-checked:border-success focus-visible:ring-success/30",
  warning:
    "border-warning/60 data-checked:border-warning data-checked:bg-warning dark:data-checked:bg-warning group-has-[:focus-visible]/field-label:data-checked:border-warning focus-visible:ring-warning/30",
  info: "border-info/60 data-checked:border-info data-checked:bg-info dark:data-checked:bg-info group-has-[:focus-visible]/field-label:data-checked:border-info focus-visible:ring-info/30",
  destructive:
    "border-destructive/60 data-checked:border-destructive data-checked:bg-destructive dark:data-checked:bg-destructive group-has-[:focus-visible]/field-label:data-checked:border-destructive focus-visible:ring-destructive/30",
}

/**
 * Riêng `card`: `tone` tô nhẹ cả thẻ (nền + viền) chứ không chỉ chấm radio, để
 * các lựa chọn phân biệt được bằng màu ngay khi chưa chọn. Đặt trước
 * `invalid`/`optionClassName` để viền lỗi vẫn thắng.
 */
const CARD_TONE: Record<AppRadioTone, string> = {
  primary: "",
  success:
    "border-success/25 bg-success/5 has-data-checked:bg-success/10 dark:has-data-checked:bg-success/15",
  warning:
    "border-warning/25 bg-warning/5 has-data-checked:bg-warning/10 dark:has-data-checked:bg-warning/15",
  info: "border-info/25 bg-info/5 has-data-checked:bg-info/10 dark:has-data-checked:bg-info/15",
  destructive:
    "border-destructive/25 bg-destructive/5 has-data-checked:bg-destructive/10 dark:has-data-checked:bg-destructive/15",
}

const COLUMNS: Record<1 | 2 | 3, string> = {
  1: "grid-cols-1",
  2: "grid-cols-1 @sm/app-radio:grid-cols-2",
  3: "grid-cols-1 @sm/app-radio:grid-cols-2 @2xl/app-radio:grid-cols-3",
}

interface OptionIds {
  radio: string
  title: string
  description: string
}

function OptionHint({ hint }: { hint: ReactNode }) {
  return (
    <AppTooltip text={hint} side="right">
      <span
        role="img"
        tabIndex={0}
        aria-label={m["common.radioGroup.hintLabel"]()}
        className="inline-flex shrink-0 rounded-sm text-primary transition-colors duration-150 outline-none hover:text-primary/80 focus-visible:ring-2 focus-visible:ring-ring/40"
      >
        <AppHugeIcon icon="HelpCircleIcon" size={14} strokeWidth={2} className="text-primary" />
      </span>
    </AppTooltip>
  )
}

/** Tiêu đề + badge + hint + trailing trên cùng một hàng. */
function OptionHeading<V extends string>({
  option,
  ids,
  as,
}: {
  option: AppRadioOption<V>
  ids: OptionIds
  as: "label" | "title"
}) {
  const title =
    as === "label" ? (
      <FieldLabel
        id={ids.title}
        htmlFor={ids.radio}
        className="text-sm leading-5 font-normal"
      >
        {option.label}
      </FieldLabel>
    ) : (
      <FieldTitle id={ids.title} className="text-sm leading-5">
        {option.icon && (
          <AppHugeIcon
            icon={option.icon}
            size={16}
            strokeWidth={1.75}
            className="text-primary"
          />
        )}
        {option.label}
      </FieldTitle>
    )

  return (
    <div className="flex min-w-0 items-center gap-1.5">
      {title}
      {option.badge}
      {option.hint && <OptionHint hint={option.hint} />}
      {option.trailing && (
        <span className="ms-auto shrink-0 ps-3 text-sm font-semibold tabular-nums">
          {option.trailing}
        </span>
      )}
    </div>
  )
}

function OptionDescription({
  id,
  children,
}: {
  id: string
  children: ReactNode
}) {
  return (
    <FieldDescription id={id} className="text-xs leading-5">
      {children}
    </FieldDescription>
  )
}

export function AppRadioGroup<V extends string = string>({
  options,
  value,
  defaultValue,
  onValueChange,
  variant = "list",
  orientation = "vertical",
  indicator = "start",
  columns,
  label,
  description,
  error,
  invalid: invalidProp = false,
  required = false,
  disabled = false,
  name,
  emptyText,
  className,
  optionClassName,
  "aria-label": ariaLabel,
}: AppRadioGroupProps<V>) {
  const baseId = useId()
  const labelId = `${baseId}-label`
  const descriptionId = `${baseId}-description`
  const errorId = `${baseId}-error`

  const invalid = invalidProp || Boolean(error)
  const describedBy =
    [description && descriptionId, error && errorId]
      .filter(Boolean)
      .join(" ") || undefined
  const isHorizontalList = variant === "list" && orientation === "horizontal"

  const idsFor = (index: number): OptionIds => ({
    radio: `${baseId}-opt-${index}`,
    title: `${baseId}-opt-${index}-title`,
    description: `${baseId}-opt-${index}-description`,
  })

  const radioFor = (
    option: AppRadioOption<V>,
    ids: OptionIds,
    extra?: string
  ) => (
    <RadioGroupItem
      id={ids.radio}
      value={option.value}
      disabled={option.disabled}
      aria-invalid={invalid || undefined}
      aria-labelledby={ids.title}
      aria-describedby={option.description ? ids.description : undefined}
      className={cn(TONE[option.tone ?? "primary"], extra)}
    />
  )

  const renderList = (option: AppRadioOption<V>, ids: OptionIds) => (
    <Field
      key={option.value}
      role="none"
      orientation="horizontal"
      data-disabled={option.disabled || disabled || undefined}
      data-invalid={invalid || undefined}
      className={cn(isHorizontalList && "w-auto", optionClassName)}
    >
      {radioFor(option, ids)}
      <FieldContent className="min-w-0">
        <OptionHeading option={option} ids={ids} as="label" />
        {option.description && (
          <OptionDescription id={ids.description}>
            {option.description}
          </OptionDescription>
        )}
      </FieldContent>
    </Field>
  )

  const renderCard = (option: AppRadioOption<V>, ids: OptionIds) => (
    <FieldLabel
      key={option.value}
      htmlFor={ids.radio}
      className={cn(
        "cursor-pointer transition-colors duration-150 has-[:disabled]:cursor-not-allowed *:data-[slot=field]:px-3 *:data-[slot=field]:py-2.5",
        CARD_TONE[option.tone ?? "primary"],
        invalid && "border-destructive/50",
        optionClassName
      )}
    >
      <Field
        role="none"
        orientation="horizontal"
        data-disabled={option.disabled || disabled || undefined}
        className="gap-3 *:data-[slot=field-content]:min-w-0"
      >
        {indicator === "start" && radioFor(option, ids, "self-center mt-0!")}
        {option.media && <div className="shrink-0">{option.media}</div>}
        <FieldContent>
          <OptionHeading option={option} ids={ids} as="title" />
          {option.description && (
            <OptionDescription id={ids.description}>
              {option.description}
            </OptionDescription>
          )}
        </FieldContent>
        {indicator === "end" && radioFor(option, ids, "self-center mt-0!")}
      </Field>
    </FieldLabel>
  )

  const renderGroupRow = (option: AppRadioOption<V>, ids: OptionIds) => (
    <FieldLabel
      key={option.value}
      htmlFor={ids.radio}
      className={cn(
        "w-full cursor-pointer items-center gap-3 rounded-none px-3.5 py-3 transition-colors duration-150 not-has-[:disabled]:hover:bg-muted/50 has-[:disabled]:cursor-not-allowed",
        (option.disabled || disabled) && "opacity-50",
        optionClassName
      )}
    >
      {indicator === "start" && radioFor(option, ids)}
      {option.media && <div className="shrink-0">{option.media}</div>}
      <div className="flex min-w-0 flex-1 flex-col gap-0.5">
        <OptionHeading option={option} ids={ids} as="title" />
        {option.description && (
          <OptionDescription id={ids.description}>
            {option.description}
          </OptionDescription>
        )}
      </div>
      {indicator === "end" && radioFor(option, ids)}
    </FieldLabel>
  )

  const renderTile = (option: AppRadioOption<V>, ids: OptionIds) => (
    <FieldLabel
      key={option.value}
      htmlFor={ids.radio}
      className={cn(
        "relative cursor-pointer transition-colors duration-150 has-[:disabled]:cursor-not-allowed *:data-[slot=field]:p-3.5 *:data-[slot=field]:pe-10",
        invalid && "border-destructive/50",
        optionClassName
      )}
    >
      <Field
        role="none"
        orientation="horizontal"
        data-disabled={option.disabled || disabled || undefined}
        className="flex-col items-start gap-3"
      >
        {radioFor(option, ids, "absolute end-3 top-3")}
        {(option.media || option.icon) && (
          <div className="flex size-9 shrink-0 items-center justify-center rounded-lg border border-border bg-background text-foreground shadow-xs shadow-black/5 *:max-h-full *:max-w-full">
            {option.media ??
              (option.icon && (
                <AppHugeIcon icon={option.icon} size={16} strokeWidth={1.75} className="text-primary" />
              ))}
          </div>
        )}
        <div className="flex min-w-0 flex-col gap-0.5">
          <OptionHeading
            option={{ ...option, icon: undefined }}
            ids={ids}
            as="title"
          />
          {option.description && (
            <OptionDescription id={ids.description}>
              {option.description}
            </OptionDescription>
          )}
        </div>
      </Field>
    </FieldLabel>
  )

  const render =
    variant === "card"
      ? renderCard
      : variant === "group"
        ? renderGroupRow
        : variant === "tile"
          ? renderTile
          : renderList

  const layoutClass =
    variant === "group"
      ? "gap-0 divide-y divide-border"
      : variant === "card" || variant === "tile"
        ? cn("grid gap-2.5", COLUMNS[columns ?? (variant === "tile" ? 2 : 1)])
        : isHorizontalList
          ? "flex flex-wrap items-center gap-x-6 gap-y-3"
          : "gap-3"

  const group =
    options.length === 0 ? (
      <p className="py-2 text-xs text-muted-foreground">
        {emptyText ?? m["common.radioGroup.empty"]()}
      </p>
    ) : (
      <RadioGroup
        value={value === undefined ? undefined : (value ?? "")}
        defaultValue={defaultValue}
        onValueChange={(next) => onValueChange?.(next as V)}
        orientation={isHorizontalList ? "horizontal" : "vertical"}
        name={name}
        required={required}
        disabled={disabled}
        aria-label={label ? undefined : ariaLabel}
        aria-labelledby={label ? labelId : undefined}
        aria-describedby={describedBy}
        aria-invalid={invalid || undefined}
        className={layoutClass}
      >
        {options.map((option, index) => render(option, idsFor(index)))}
      </RadioGroup>
    )

  const labelNode = label && (
    <>
      {label}
      {required && (
        <span aria-hidden className="ms-0.5 text-destructive">
          *
        </span>
      )}
    </>
  )

  return (
    <div
      className={cn(
        "@container/app-radio flex w-full flex-col gap-2.5",
        className
      )}
    >
      {variant === "group" ? (
        <Frame spacing="sm">
          {(label || description) && (
            <FrameHeader>
              {label && <FrameTitle id={labelId}>{labelNode}</FrameTitle>}
              {description && (
                <FrameDescription
                  id={descriptionId}
                  className="text-xs leading-5"
                >
                  {description}
                </FrameDescription>
              )}
            </FrameHeader>
          )}
          <FramePanel className={cn("p-0", invalid && "border-destructive/50")}>
            {group}
          </FramePanel>
        </Frame>
      ) : (
        <>
          {(label || description) && (
            <div className="flex flex-col gap-0.5">
              {label && (
                <div
                  id={labelId}
                  className="text-sm leading-5 font-medium tracking-tight"
                >
                  {labelNode}
                </div>
              )}
              {description && (
                <p
                  id={descriptionId}
                  className="text-xs leading-5 text-muted-foreground"
                >
                  {description}
                </p>
              )}
            </div>
          )}
          {group}
        </>
      )}
      {error && <FieldError id={errorId}>{error}</FieldError>}
    </div>
  )
}
