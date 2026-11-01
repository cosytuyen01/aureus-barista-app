import { useEffect, useRef, useState, type ReactNode } from "react"
import type { IconSvgElement } from "@hugeicons/react"
import {
  Alert02Icon,
  ArrowLeft01Icon,
  ArrowRight01Icon,
  Loading03Icon,
  Tick02Icon,
} from "@hugeicons/core-free-icons"

import { AppHugeIcon, type IconName } from "@/components/general"
import { Badge } from "@/components/reui/badge"
import {
  Stepper,
  StepperContent,
  StepperIndicator,
  StepperItem,
  StepperNav,
  StepperPanel,
  StepperSeparator,
  StepperTrigger,
  useStepItem,
} from "@/components/reui/stepper"
import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"
import { m } from "@/lib/i18n/messages";

/**
 * Stepper dùng chung cho wizard nhiều bước (đăng ký, xác nhận, duyệt
 * làm việc, onboarding…). Bọc primitive `reui/stepper` bằng API khai báo
 * `steps[]` để màn nghiệp vụ không phải tự dựng lại nav/indicator/đường nối.
 *
 * - Bố cục: `variant` × `orientation`. Dọc chỉ nhận `indicator`/`inline` — ép ở
 *   tầng type vì các bố cục còn lại không có nghĩa khi xếp dọc.
 * - Tiến tới luôn đi qua `beforeNext` (nút Tiếp tục, bấm bước, phím Enter);
 *   lùi thì không. Guard async → bước hiện tại hiện spinner, mọi thao tác điều
 *   hướng bị khoá tới khi xong; kết quả về trễ sau khi bước đã đổi từ bên ngoài
 *   sẽ bị bỏ.
 * - `linear`: chỉ nhảy tới bước mà mọi bước trước nó đã xong (đã đi qua hoặc
 *   `completed`). Không bật thì bấm bước nào cũng được, vẫn qua guard.
 * - `onValueChange` chỉ bắn SAU khi guard cho qua — parent controlled không
 *   phải tự chặn lại.
 * - Chiều ngang tự thu gọn nhãn theo bề rộng container (không theo viewport),
 *   nên đặt trong sheet/dialog hẹp vẫn không vỡ.
 * - `readOnly`: cùng hình nhưng chỉ để xem tiến trình (trạng thái phiếu, đơn…)
 *   — bước không bấm được, không vào thứ tự Tab, ngữ nghĩa là danh sách có
 *   `aria-current="step"` thay vì tablist.
 */

export type AppStepperVariant =
  | "indicator"
  | "inline"
  | "stacked"
  | "centered"
  | "bar"
  | "progress"
export type AppStepperVerticalVariant = Extract<
  AppStepperVariant,
  "indicator" | "inline"
>
export type AppStepperSize = "sm" | "md" | "lg"
export type AppStepperTone = "primary" | "success"
export type AppStepperControls = "none" | "buttons" | "compact"

export interface AppStepperStep {
  /** Khoá ổn định khi danh sách bước thay đổi động; mặc định dùng chỉ số. */
  key?: string
  title?: ReactNode
  description?: ReactNode
  icon?: IconName | IconSvgElement
  /** Nhãn phụ cạnh tiêu đề — "Tuỳ chọn", "Mới"… */
  badge?: ReactNode
  content?: ReactNode
  /** Đánh dấu xong từ dữ liệu có sẵn (resume wizard), kể cả khi chưa đi qua. */
  completed?: boolean
  disabled?: boolean
  /** Chỉ hiển thị khi bước đang active — giống primitive. */
  loading?: boolean
  error?: boolean
}

export interface AppStepperApi {
  step: number
  total: number
  /** Không còn bước khả dụng phía trước / phía sau (đã bỏ qua bước disabled). */
  isFirst: boolean
  isLast: boolean
  isPending: boolean
  isFinished: boolean
  canFinish: boolean
  next: () => Promise<boolean>
  prev: () => void
  goTo: (step: number) => Promise<boolean>
}

type AppStepperLayoutProps =
  | { orientation?: "horizontal"; variant?: AppStepperVariant }
  | { orientation: "vertical"; variant?: AppStepperVerticalVariant }

export type AppStepperProps = AppStepperLayoutProps & {
  steps: readonly AppStepperStep[]
  /** Bước hiện tại, đánh số từ 1. */
  value?: number
  defaultValue?: number
  onValueChange?: (step: number) => void
  marker?: "number" | "dot"
  size?: AppStepperSize
  completedTone?: AppStepperTone
  showCompletedIcon?: boolean
  showSeparator?: boolean
  /** Dòng "Bước N" phía trên tiêu đề. */
  showStepLabel?: boolean
  /** Badge trạng thái tự đổi theo bước: đang làm / xong / chưa bắt đầu / lỗi. */
  showStatus?: boolean
  linear?: boolean
  /** Trả `false` (hoặc ném lỗi) để chặn tiến tới. Nhận bước đang đứng. */
  beforeNext?: (step: number) => boolean | Promise<boolean>
  /** Bấm Hoàn tất ở bước cuối, sau khi `beforeNext` cho qua. */
  onComplete?: () => void | Promise<void>
  /** Lỗi ném ra từ `beforeNext`/`onComplete`. Không truyền thì ghi console. */
  onError?: (error: unknown, step: number) => void
  controls?: AppStepperControls
  /** Thay toàn bộ cụm điều khiển mặc định. */
  renderControls?: (api: AppStepperApi) => ReactNode
  labels?: Partial<Record<"back" | "next" | "finish", ReactNode>>
  /** Giữ DOM của các bước ẩn — input không-controlled không mất giá trị. */
  keepMounted?: boolean
  /**
   * Chỉ hiển thị tiến trình — dùng kèm `value` lấy từ dữ liệu (vd trạng thái
   * workflow). Bỏ qua `controls`/`beforeNext`: không có gì để điều hướng.
   */
  readOnly?: boolean
  className?: string
  navClassName?: string
  panelClassName?: string
  "aria-label"?: string
}

type IndicatorKind = "circle" | "bar" | "progress"

interface LayoutClasses {
  nav: string
  item: string
  trigger: string
  separator: string | null
}

const SIZE: Record<
  AppStepperSize,
  { box: string; icon: number; title: string; cssVar: string }
> = {
  sm: {
    box: "size-5 text-[0.625rem]",
    icon: 11,
    title: "text-[0.8125rem] leading-5",
    cssVar: "[--app-stepper-ind:1.25rem]",
  },
  md: {
    box: "size-6 text-xs",
    icon: 13,
    title: "text-sm leading-5",
    cssVar: "[--app-stepper-ind:1.5rem]",
  },
  lg: {
    box: "size-8 text-sm",
    icon: 16,
    title: "text-[0.9375rem] leading-6 font-semibold",
    cssVar: "[--app-stepper-ind:2rem]",
  },
}

const HORIZONTAL_LAYOUT: Record<AppStepperVariant, LayoutClasses> = {
  indicator: {
    nav: "items-center",
    item: "",
    trigger: "",
    separator: "mx-1.5",
  },
  inline: {
    nav: "items-center",
    item: "",
    trigger: "gap-2 rounded-md text-start",
    separator: "mx-2.5 min-w-4",
  },
  stacked: {
    nav: "items-start gap-3",
    item: "relative flex-1 items-start",
    trigger: "grow flex-col items-start gap-2.5 rounded-md text-start",
    separator:
      "absolute m-0 top-[calc(var(--app-stepper-ind)/2_-_1px)] start-[calc(var(--app-stepper-ind)_+_0.375rem)] group-data-[orientation=horizontal]/stepper-nav:w-[calc(100%_-_var(--app-stepper-ind))] group-data-[orientation=horizontal]/stepper-nav:flex-none",
  },
  centered: {
    nav: "items-start",
    item: "relative flex-1 items-start",
    trigger: "flex-col gap-2 rounded-md px-1 text-center",
    separator:
      "absolute m-0 top-[calc(var(--app-stepper-ind)/2_-_1px)] start-[calc(50%_+_var(--app-stepper-ind)/2_+_0.375rem)] group-data-[orientation=horizontal]/stepper-nav:w-[calc(100%_-_var(--app-stepper-ind)_-_0.75rem)] group-data-[orientation=horizontal]/stepper-nav:flex-none",
  },
  bar: {
    nav: "items-start gap-4",
    item: "flex-1 items-start",
    trigger: "grow flex-col items-start gap-3 rounded-sm text-start",
    separator: null,
  },
  progress: {
    nav: "items-center",
    item: "flex-1",
    trigger: "w-full py-2",
    separator: null,
  },
}

const VERTICAL_LAYOUT: Record<AppStepperVerticalVariant, LayoutClasses> = {
  indicator: {
    nav: "shrink-0",
    item: "",
    trigger: "",
    separator: "my-1",
  },
  inline: {
    nav: "shrink-0",
    item: "relative items-start not-last:flex-1",
    trigger: "items-start gap-2.5 rounded-md pb-7 text-start last:pb-0",
    separator:
      "absolute m-0 start-[calc(var(--app-stepper-ind)/2_-_1px)] top-[calc(var(--app-stepper-ind)_+_0.25rem)] group-data-[orientation=vertical]/stepper-nav:h-[calc(100%_-_var(--app-stepper-ind)_-_0.5rem)]",
  },
}

// Each state gets its own class so tailwind-merge drops the primitive's
// same-variant defaults instead of relying on CSS source order.
const CIRCLE_BASE =
  "border font-medium tabular-nums transition-[background-color,border-color,color,box-shadow] duration-200 ease-out data-[state=inactive]:border-border data-[state=inactive]:bg-background data-[state=inactive]:text-muted-foreground data-[state=active]:border-primary data-[state=active]:ring-3 data-[state=active]:ring-primary/15"

const CIRCLE_TONE: Record<AppStepperTone, string> = {
  primary: "data-[state=completed]:border-primary",
  success:
    "data-[state=completed]:border-success data-[state=completed]:bg-success data-[state=completed]:text-white",
}

const CIRCLE_ERROR =
  "data-[state=inactive]:border-destructive data-[state=inactive]:bg-destructive data-[state=inactive]:text-white data-[state=active]:border-destructive data-[state=active]:bg-destructive data-[state=active]:text-white data-[state=active]:ring-destructive/15 data-[state=completed]:border-destructive data-[state=completed]:bg-destructive data-[state=completed]:text-white"

const BAR_BASE =
  "w-full bg-border transition-colors duration-300 ease-in-out data-[state=active]:bg-primary"

const BAR_TONE: Record<AppStepperTone, string> = {
  primary: "data-[state=completed]:bg-primary",
  success: "data-[state=completed]:bg-success",
}

const BAR_ERROR =
  "data-[state=inactive]:bg-destructive data-[state=active]:bg-destructive data-[state=completed]:bg-destructive"

const SEPARATOR_TONE: Record<AppStepperTone, string> = {
  primary: "group-data-[state=completed]/step:bg-primary",
  success: "group-data-[state=completed]/step:bg-success",
}

// Ngưỡng thu gọn nhãn tăng theo số bước: 3 bước vừa khung 384px, 5 bước thì không.
const INLINE_COLLAPSE = {
  few: "@max-sm/app-stepper:group-data-[state=inactive]/step:sr-only @max-sm/app-stepper:group-data-[state=completed]/step:sr-only",
  some: "@max-lg/app-stepper:group-data-[state=inactive]/step:sr-only @max-lg/app-stepper:group-data-[state=completed]/step:sr-only",
  many: "@max-2xl/app-stepper:group-data-[state=inactive]/step:sr-only @max-2xl/app-stepper:group-data-[state=completed]/step:sr-only",
} as const

const clampStep = (step: number, total: number) =>
  Math.min(Math.max(1, Math.trunc(step) || 1), Math.max(total, 1))

const isThenable = (value: unknown): value is PromiseLike<unknown> =>
  typeof (value as PromiseLike<unknown> | null)?.then === "function"

function progressRadius(index: number, total: number) {
  if (total === 1) return "rounded-full"
  if (index === 0) return "rounded-[999px_0_0_999px]"
  if (index === total - 1) return "rounded-[0_999px_999px_0]"
  return "rounded-none"
}

function indicatorClass(
  kind: IndicatorKind,
  opts: {
    size: AppStepperSize
    tone: AppStepperTone
    error: boolean
    loading: boolean
    index: number
    total: number
  }
) {
  if (kind === "circle") {
    return cn(
      SIZE[opts.size].box,
      CIRCLE_BASE,
      opts.error ? CIRCLE_ERROR : CIRCLE_TONE[opts.tone]
    )
  }
  return cn(
    BAR_BASE,
    kind === "bar"
      ? "h-1 rounded-full"
      : cn("h-2", progressRadius(opts.index, opts.total)),
    opts.error ? BAR_ERROR : BAR_TONE[opts.tone],
    opts.loading && "animate-pulse"
  )
}

function StepMarker({
  step,
  index,
  marker,
  iconSize,
  showCompletedIcon,
}: {
  step: AppStepperStep
  index: number
  marker: "number" | "dot"
  iconSize: number
  showCompletedIcon: boolean
}) {
  const { state, isLoading } = useStepItem()

  if (isLoading) {
    return (
      <AppHugeIcon
        icon={Loading03Icon}
        size={iconSize}
        strokeWidth={2}
        className="animate-spin"
      />
    )
  }
  if (step.error) {
    return <AppHugeIcon icon={Alert02Icon} size={iconSize} strokeWidth={2} />
  }
  if (state === "completed" && showCompletedIcon) {
    return <AppHugeIcon icon={Tick02Icon} size={iconSize} strokeWidth={2.5} />
  }
  if (step.icon) {
    return <AppHugeIcon icon={step.icon} size={iconSize} strokeWidth={1.75} />
  }
  if (marker === "dot") {
    return state === "active" ? (
      <span className="block size-1.5 rounded-full bg-current" />
    ) : null
  }
  return <>{index + 1}</>
}

function StepStatus({ error }: { error?: boolean }) {
  const { state, isLoading } = useStepItem()
  if (error) {
    return (
      <Badge size="sm" variant="destructive-light">
        {m["common.stepper.statusError"]()}
      </Badge>
    )
  }
  if (isLoading) {
    return (
      <Badge size="sm" variant="info-light">
        {m["common.stepper.statusLoading"]()}
      </Badge>
    )
  }
  if (state === "active") {
    return (
      <Badge size="sm" variant="primary-light">
        {m["common.stepper.statusActive"]()}
      </Badge>
    )
  }
  if (state === "completed") {
    return (
      <Badge size="sm" variant="success-light">
        {m["common.stepper.statusCompleted"]()}
      </Badge>
    )
  }
  return (
    <Badge size="sm" variant="secondary" className="text-muted-foreground">
      {m["common.stepper.statusPending"]()}
    </Badge>
  )
}

function StepText({
  step,
  index,
  variant,
  size,
  vertical,
  collapseClass,
  showStepLabel,
  showStatus,
}: {
  step: AppStepperStep
  index: number
  variant: AppStepperVariant
  size: AppStepperSize
  vertical: boolean
  collapseClass?: string
  showStepLabel: boolean
  showStatus: boolean
}) {
  const centered = variant === "centered"

  return (
    <span
      className={cn(
        "flex min-w-0 flex-col",
        centered ? "items-center" : "items-start",
        size === "lg" || variant === "stacked" ? "gap-1" : "gap-0.5",
        vertical && "min-h-[var(--app-stepper-ind)] justify-center",
        collapseClass
      )}
    >
      {showStepLabel && (
        <span className="text-[0.625rem] leading-4 font-semibold tracking-wide text-muted-foreground uppercase">
          {m["common.stepper.stepLabel"]({ step: index + 1 })}
        </span>
      )}
      {(step.title || step.badge) && (
        <span className="flex max-w-full items-center gap-1.5">
          {step.title && (
            <span
              data-slot="stepper-title"
              className={cn(
                SIZE[size].title,
                "tracking-tight",
                size !== "lg" && "font-medium",
                variant === "inline" && !vertical && "whitespace-nowrap",
                step.error
                  ? "text-destructive"
                  : "text-foreground group-data-[state=inactive]/step:text-muted-foreground"
              )}
            >
              {step.title}
            </span>
          )}
          {step.badge}
        </span>
      )}
      {step.description && (
        <span
          data-slot="stepper-description"
          className={cn(
            "text-xs leading-4 text-muted-foreground",
            (variant === "stacked" || centered) && "@max-md/app-stepper:sr-only"
          )}
        >
          {step.description}
        </span>
      )}
      {showStatus && <StepStatus error={step.error} />}
      {step.error && !showStatus && (
        <span className="sr-only">{m["common.stepper.statusError"]()}</span>
      )}
    </span>
  )
}

// Rendered as its own element instead of calling `renderControls(api)` inline:
// the api's handlers close over refs, which `react-hooks/refs` rejects when
// passed to a call during render. As a side benefit the slot may use hooks.
function ControlsSlot({
  render,
  api,
}: {
  render: (api: AppStepperApi) => ReactNode
  api: AppStepperApi
}) {
  return render(api)
}

export function AppStepper(props: AppStepperProps) {
  const {
    steps,
    value,
    defaultValue = 1,
    onValueChange,
    orientation = "horizontal",
    variant = "inline",
    marker = "number",
    size = "md",
    completedTone = "primary",
    showCompletedIcon = true,
    showSeparator = true,
    showStepLabel = false,
    showStatus = false,
    linear = false,
    beforeNext,
    onComplete,
    onError,
    controls: controlsProp = "none",
    renderControls: renderControlsProp,
    labels,
    keepMounted = false,
    readOnly = false,
    className,
    navClassName,
    panelClassName,
    "aria-label": ariaLabel,
  } = props

  // Chỉ xem thì không có gì để điều hướng — bỏ mọi cụm điều khiển.
  const controls = readOnly ? "none" : controlsProp
  const renderControls = readOnly ? undefined : renderControlsProp

  const total = steps.length
  const isControlled = value !== undefined

  const [uncontrolledStep, setUncontrolledStep] = useState(defaultValue)
  const current = clampStep(isControlled ? value : uncontrolledStep, total)

  const [furthest, setFurthest] = useState(current)
  const [finished, setFinished] = useState(false)
  const [prevCurrent, setPrevCurrent] = useState(current)
  if (prevCurrent !== current) {
    setPrevCurrent(current)
    setFinished(false)
    if (current > furthest) setFurthest(current)
  }

  const [isPending, setIsPending] = useState(false)
  const pendingRef = useRef(false)
  const mountedRef = useRef(false)
  const epochRef = useRef(0)

  useEffect(() => {
    mountedRef.current = true
    return () => {
      mountedRef.current = false
    }
  }, [])

  // Bumped on every settled step change so a guard that resolves after the
  // parent moved the stepper elsewhere cannot drag it forward again.
  useEffect(() => {
    epochRef.current += 1
  }, [current])

  if (total === 0) return null

  const commit = (target: number) => {
    if (!isControlled) setUncontrolledStep(target)
    onValueChange?.(target)
  }

  const runTask = async (task: () => unknown, step: number) => {
    try {
      let result = task()
      // Only async work flips the pending UI; a sync guard would otherwise
      // flash the spinner for a frame on every click.
      if (isThenable(result)) {
        pendingRef.current = true
        setIsPending(true)
        result = await result
      }
      return result !== false
    } catch (error) {
      if (onError) onError(error, step)
      else console.error("[AppStepper] step task failed", { step, error })
      return false
    } finally {
      if (pendingRef.current) {
        pendingRef.current = false
        if (mountedRef.current) setIsPending(false)
      }
    }
  }

  // A disabled step is "not applicable", so linear mode may pass over it.
  const isDone = (step: number) =>
    Boolean(steps[step - 1]?.completed || steps[step - 1]?.disabled) ||
    step < furthest

  const findEnabled = (from: number, direction: 1 | -1) => {
    for (let step = from; step >= 1 && step <= total; step += direction) {
      if (!steps[step - 1]?.disabled) return step
    }
    return null
  }
  const nextTarget = findEnabled(current + 1, 1)
  const prevTarget = findEnabled(current - 1, -1)

  const isReachable = (target: number) => {
    if (!linear || target <= current) return true
    for (let step = current + 1; step < target; step++) {
      if (!isDone(step)) return false
    }
    return true
  }

  const goTo = async (target: number) => {
    if (pendingRef.current) return false
    if (target === current || target < 1 || target > total) return false
    if (steps[target - 1]?.disabled || !isReachable(target)) return false

    if (target < current) {
      commit(target)
      return true
    }

    const epoch = epochRef.current
    const passed = await runTask(() => beforeNext?.(current) ?? true, current)
    if (!passed || !mountedRef.current || epoch !== epochRef.current) {
      return false
    }
    commit(target)
    return true
  }

  const next = async () => {
    if (nextTarget !== null) return goTo(nextTarget)
    if (!onComplete || pendingRef.current || finished) return false

    const passed = await runTask(() => beforeNext?.(current) ?? true, current)
    if (!passed || !mountedRef.current) return false

    const done = await runTask(onComplete, current)
    if (done && mountedRef.current) setFinished(true)
    return done
  }

  const prev = () => {
    if (prevTarget !== null) void goTo(prevTarget)
  }

  const isFirst = prevTarget === null
  const isLast = nextTarget === null
  const canFinish = Boolean(onComplete)

  const api: AppStepperApi = {
    step: current,
    total,
    isFirst,
    isLast,
    isPending,
    isFinished: finished,
    canFinish,
    next,
    prev,
    goTo,
  }

  const vertical = orientation === "vertical"
  const layout = vertical
    ? (VERTICAL_LAYOUT[variant as AppStepperVerticalVariant] ??
      VERTICAL_LAYOUT.inline)
    : HORIZONTAL_LAYOUT[variant]
  const kind: IndicatorKind =
    variant === "bar" ? "bar" : variant === "progress" ? "progress" : "circle"
  const hasText = variant !== "indicator" && variant !== "progress"
  const hasContent = steps.some((step) => step.content !== undefined)
  const collapseClass =
    !vertical && variant === "inline"
      ? INLINE_COLLAPSE[total <= 3 ? "few" : total === 4 ? "some" : "many"]
      : undefined

  const stepLabel = (index: number) => {
    const base = m["common.stepper.stepLabel"]({ step: index + 1 })
    const title = steps[index]?.title
    const label = typeof title === "string" ? `${base}: ${title}` : base
    return steps[index]?.error ? `${label} (${m["common.stepper.statusError"]()})` : label
  }

  const backLabel = labels?.back ?? m["common.stepper.back"]()
  const nextLabel =
    isLast && canFinish
      ? (labels?.finish ?? m["common.stepper.finish"]())
      : (labels?.next ?? m["common.stepper.next"]())

  const nav = (
    <StepperNav
      aria-label={ariaLabel ?? m["common.stepper.navLabel"]()}
      {...(readOnly ? { role: "list", "aria-orientation": undefined } : {})}
      className={cn(layout.nav, navClassName)}
    >
      {steps.map((step, index) => {
        const stepNumber = index + 1
        const isLastItem = index === total - 1
        const loading = Boolean(
          step.loading || (isPending && stepNumber === current)
        )
        const content = (
          <>
            <StepperIndicator
              className={indicatorClass(kind, {
                size,
                tone: completedTone,
                error: Boolean(step.error),
                loading: loading && stepNumber === current,
                index,
                total,
              })}
            >
              {kind === "circle" && (
                <StepMarker
                  step={step}
                  index={index}
                  marker={marker}
                  iconSize={SIZE[size].icon}
                  showCompletedIcon={showCompletedIcon}
                />
              )}
            </StepperIndicator>
            {hasText && (
              <StepText
                step={step}
                index={index}
                variant={variant}
                size={size}
                vertical={vertical}
                collapseClass={collapseClass}
                showStepLabel={showStepLabel}
                showStatus={showStatus}
              />
            )}
          </>
        )

        return (
          <StepperItem
            key={step.key ?? index}
            step={stepNumber}
            completed={Boolean(step.completed) || (finished && isLastItem)}
            disabled={
              Boolean(step.disabled) || (linear && !isReachable(stepNumber))
            }
            loading={loading}
            className={layout.item}
            {...(readOnly ? { role: "listitem" } : {})}
          >
            {readOnly ? (
              // `asChild` + span: giữ đúng hình/trạng thái của primitive nhưng
              // bỏ nghĩa tab và mọi tương tác (click, phím, Tab).
              <StepperTrigger
                asChild
                role={undefined}
                tabIndex={-1}
                aria-selected={undefined}
                aria-controls={undefined}
                aria-current={stepNumber === current ? "step" : undefined}
                aria-label={hasText ? undefined : stepLabel(index)}
                onClick={undefined}
                onKeyDown={undefined}
                className={cn(layout.trigger, "cursor-default")}
              >
                <span>{content}</span>
              </StepperTrigger>
            ) : (
              <StepperTrigger
                className={layout.trigger}
                aria-label={hasText ? undefined : stepLabel(index)}
              >
                {content}
              </StepperTrigger>
            )}

            {showSeparator && layout.separator !== null && !isLastItem && (
              <StepperSeparator
                className={cn(
                  "rounded-full bg-border transition-colors duration-300 ease-in-out",
                  layout.separator,
                  SEPARATOR_TONE[completedTone]
                )}
              />
            )}
          </StepperItem>
        )
      })}
    </StepperNav>
  )

  const nextButton = (
    <Button
      size="lg"
      onClick={() => void next()}
      disabled={isPending || finished || (isLast && !canFinish)}
      aria-busy={isPending || undefined}
    >
      {isPending && (
        <AppHugeIcon
          icon={Loading03Icon}
          size={14}
          strokeWidth={2}
          className="animate-spin"
          data-icon="inline-start"
        />
      )}
      {nextLabel}
      {!isPending && !isLast && (
        <AppHugeIcon
          icon={ArrowRight01Icon}
          size={14}
          strokeWidth={2}
          data-icon="inline-end"
        />
      )}
    </Button>
  )

  const compactRow = controls === "compact" && !renderControls && (
    <div className="flex items-center justify-between gap-3">
      <Button
        variant="link"
        onClick={prev}
        disabled={isPending}
        className={cn("h-auto px-0 py-1", isFirst && "invisible")}
      >
        <AppHugeIcon
          icon={ArrowLeft01Icon}
          size={14}
          strokeWidth={2}
          data-icon="inline-start"
        />
        {backLabel}
      </Button>
      <p aria-hidden className="text-sm font-medium tabular-nums">
        <span className="text-foreground">{current}</span>{" "}
        <span className="text-muted-foreground/60">/ {total}</span>
      </p>
    </div>
  )

  const footer = renderControls ? (
    <ControlsSlot render={renderControls} api={api} />
  ) : controls === "buttons" ? (
    <div className="flex items-center justify-between gap-2.5">
      <Button
        size="lg"
        variant="outline"
        onClick={prev}
        disabled={isFirst || isPending}
      >
        <AppHugeIcon
          icon={ArrowLeft01Icon}
          size={14}
          strokeWidth={2}
          data-icon="inline-start"
        />
        {backLabel}
      </Button>
      {nextButton}
    </div>
  ) : controls === "compact" ? (
    <div className="flex justify-end">{nextButton}</div>
  ) : null

  const panel = hasContent && (
    <StepperPanel className={cn("text-sm", panelClassName)}>
      {steps.map(
        (step, index) =>
          step.content !== undefined && (
            <StepperContent
              key={step.key ?? index}
              value={index + 1}
              forceMount={keepMounted || undefined}
            >
              {step.content}
            </StepperContent>
          )
      )}
    </StepperPanel>
  )

  const hasBody = Boolean(panel || footer || compactRow)

  return (
    <div
      className={cn(
        "@container/app-stepper w-full",
        SIZE[size].cssVar,
        className
      )}
    >
      <Stepper
        value={current}
        onValueChange={(step) => void goTo(step)}
        orientation={orientation}
        aria-busy={isPending || undefined}
        className={cn(
          "flex",
          vertical
            ? "gap-8 @max-md/app-stepper:flex-col @max-md/app-stepper:gap-6"
            : "flex-col gap-6"
        )}
      >
        {vertical ? (
          <>
            {nav}
            {hasBody && (
              <div className="flex min-w-0 flex-1 flex-col gap-5">
                {compactRow}
                {panel}
                {footer}
              </div>
            )}
          </>
        ) : (
          <>
            <div className="flex flex-col gap-1.5">
              {nav}
              {compactRow}
            </div>
            {panel}
            {footer}
          </>
        )}
        <p className="sr-only" aria-live="polite">
          {m["common.stepper.progress"]({ current, total })}
          {typeof steps[current - 1]?.title === "string" &&
            `: ${steps[current - 1]?.title}`}
        </p>
      </Stepper>
    </div>
  )
}
