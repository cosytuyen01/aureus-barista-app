/**
 * App notify family — toast trên nền sonner (`toast.custom`), đồng bộ API với
 * Landsoft-One-Web để call site dùng chung một cách viết.
 *
 * AppNotifyCard         — shell hiển thị: icon badge, title/description, chi tiết
 *                         lỗi thu gọn, copy, CTA, thanh đếm ngược. Dùng được ngoài toast.
 * AppNotifyProgressCard — biến thể tiến độ (upload/import) cập nhật theo id.
 * notify.*              — API imperative, gọi được ngoài React (hook, service).
 * configureAppNotify    — nạp label i18n một lần; call site không phải truyền dict.
 *
 * Màu tone đọc token `success` / `destructive` / `warning` / `info` của
 * globals.css — `*-foreground` ở dự án này là màu chữ trên nền nhạt nên chữ
 * trên nền đặc dùng màu cố định.
 */

import {
  useCallback,
  useState,
  type PointerEvent as ReactPointerEvent,
  type ReactElement,
  type ReactNode,
} from "react"
import { toast, type ExternalToast } from "sonner"
import AppHugeIcon, {
  type AppIconSource,
  type AppIconComponent,
} from "@/components/general/app-huge-icon"
import type { LucideIcon } from "lucide-react"

import { Separator } from "@/components/ui/separator"
import {
  formatErrorToastDescription,
  isBeErrorCodeToken,
  resolveUserFacingApiMessage,
} from "@/lib/api/format-api-error-message"
import { ApiRequestError, type ApiErrorDetail } from "@/lib/api/handle-api"
import { cn } from "@/lib/utils"
import { m } from "@/lib/i18n"

// ─── Types ──────────────────────────────────────────────────────────────────

export type NotifyTone = "success" | "error" | "warning" | "info" | "neutral"
export type NotifySurface = "plain" | "invert"
export type NotifyPosition = NonNullable<ExternalToast["position"]>
export type NotifyDurationPreset = "short" | "normal" | "long" | "persistent"
export type NotifyId = string | number

export type NotifyAction = {
  label: string
  onClick?: () => void
  /** Màu nút; mặc định theo tone của toast. */
  tone?: NotifyTone
  /** Giữ toast mở sau khi bấm. Mặc định đóng. */
  keepOpen?: boolean
}

export interface AppNotifyOptions {
  title: string
  description?: string
  tone?: NotifyTone
  surface?: NotifySurface
  /** Ghi đè icon mặc định của tone bằng nội dung tùy chỉnh. */
  icon?: ReactNode | LucideIcon | AppIconComponent
  /**
   * Ghi đè icon mặc định của tone bằng icon Hugeicons. Ưu tiên hơn `icon`.
   */
  iconSource?: AppIconSource
  /** Class bổ sung cho icon render từ `iconSource` (vd. `animate-spin`). */
  iconClassName?: string
  position?: NotifyPosition
  duration?: number | NotifyDurationPreset
  /** Truyền lại id để cập nhật toast đang hiển thị (loading → kết quả). */
  id?: NotifyId
  dismissible?: boolean
  action?: NotifyAction
  cancel?: NotifyAction
  /** Nút sao chép nội dung. Mặc định bật cho tone `error`. */
  copyable?: boolean | { text?: string }
  /** Mã lỗi hiển thị dạng `CODE: message`. */
  errorCode?: string
  errorDetails?: ApiErrorDetail[]
  onDismiss?: () => void
  className?: string
}

export type AppNotifyLabels = {
  dismiss: string
  copy: string
  copied: string
  errorDetails: string
  retry: string
  cancel: string
}

// ─── Config (nạp 1 lần qua AppNotifyLocaleBridge) ────────────────────────────

const FALLBACK_LABELS: AppNotifyLabels = {
  dismiss: "Đóng thông báo",
  copy: "Sao chép nội dung thông báo",
  copied: "Đã sao chép nội dung",
  errorDetails: "Chi tiết lỗi",
  retry: "Thử lại",
  cancel: "Huỷ",
}

type AppNotifyDefaults = {
  position: NotifyPosition
  surface: NotifySurface
}

let labels: AppNotifyLabels = FALLBACK_LABELS
let defaults: AppNotifyDefaults = { position: "top-right", surface: "plain" }
let configured = false

export function configureAppNotify(next: {
  labels?: Partial<AppNotifyLabels>
  defaults?: Partial<AppNotifyDefaults>
}) {
  if (next.labels) labels = { ...labels, ...next.labels }
  if (next.defaults) defaults = { ...defaults, ...next.defaults }
  configured = true
}

function warnIfUnconfigured() {
  if (configured || process.env.NODE_ENV === "production") return
  configured = true // cảnh báo một lần
  console.warn(
    "[app-notify] configureAppNotify() chưa được gọi — đang dùng label tiếng Việt mặc định."
  )
}

// ─── Duration ────────────────────────────────────────────────────────────────

const DURATION_PRESETS: Record<NotifyDurationPreset, number> = {
  short: 3_000,
  normal: 6_000,
  long: 12_000,
  persistent: Number.POSITIVE_INFINITY,
}

const TONE_DURATION: Record<NotifyTone, number> = {
  success: 5_000,
  info: 5_000,
  neutral: 5_000,
  warning: 8_000,
  error: 12_000,
}

const ERROR_DETAILS_DURATION = 20_000

function resolveDuration(tone: NotifyTone, options: AppNotifyOptions): number {
  const { duration, errorDetails } = options
  if (typeof duration === "number") return duration
  if (typeof duration === "string") return DURATION_PRESETS[duration]
  if (errorDetails?.length) return ERROR_DETAILS_DURATION
  return TONE_DURATION[tone]
}

// ─── Style tokens ────────────────────────────────────────────────────────────

const SURFACE_CLASS: Record<NotifySurface, string> = {
  plain: "bg-popover text-popover-foreground border border-border",
  invert: "bg-invert text-invert-foreground border border-transparent",
}

const TONE_BADGE: Record<NotifyTone, string> = {
  success: "bg-success text-white",
  error: "bg-destructive text-white",
  warning: "bg-warning text-yellow-950",
  info: "bg-info text-white",
  neutral: "bg-muted text-foreground",
}

const TONE_BAR: Record<NotifyTone, string> = {
  success: "bg-success",
  error: "bg-destructive",
  warning: "bg-warning",
  info: "bg-info",
  neutral: "bg-muted-foreground",
}

/** `brightness-95` thay cho một bậc màu đậm hơn — giữ được ở cả hai theme. */
const TONE_CTA: Record<NotifyTone, string> = {
  success: "border-transparent bg-success text-white hover:brightness-95",
  error: "border-transparent bg-destructive text-white hover:brightness-95",
  warning: "border-transparent bg-warning text-yellow-950 hover:brightness-95",
  info: "border-transparent bg-info text-white hover:brightness-95",
  neutral: "border-border bg-muted text-foreground hover:brightness-95",
}

const TONE_ICON: Record<NotifyTone, AppIconSource> = {
  success: "Tick01Icon",
  error: "Cancel01Icon",
  warning: "Alert02Icon",
  info: "InformationCircleIcon",
  neutral: "Notification01Icon",
}

const CARD_CLASS =
  "relative isolate flex w-[356px] max-w-[calc(100vw-2rem)] flex-col gap-3 overflow-hidden rounded-md p-4 shadow-lg"

function mutedTextClass(surface: NotifySurface) {
  return surface === "invert"
    ? "text-invert-foreground/70"
    : "text-muted-foreground"
}

function hairlineClass(surface: NotifySurface) {
  return surface === "invert" ? "bg-border/10" : "bg-border"
}

/** Rãnh chạy của thanh tiến độ — `bg-white/10` tàng hình trên nền sáng. */
function trackClass(surface: NotifySurface) {
  return surface === "invert" ? "bg-white/10" : "bg-muted"
}

function iconButtonClass(surface: NotifySurface) {
  // [&_svg]:pointer-events-none + stopPropagation — sonner bắt swipe theo
  // event.target; bấm trúng icon sẽ biến thành thao tác vuốt và nuốt mất click.
  return cn(
    "inline-flex size-6 shrink-0 cursor-pointer items-center justify-center rounded-md border transition-colors outline-none [&_svg]:pointer-events-none",
    "focus-visible:ring-2 focus-visible:ring-current/25",
    surface === "invert"
      ? "border-border/10 bg-background/10 text-invert-foreground hover:bg-background/20"
      : "border-border/80 bg-background text-foreground hover:bg-muted"
  )
}

function ctaBaseClass(surface: NotifySurface) {
  return cn(
    "inline-flex h-7 cursor-pointer items-center justify-center rounded-md border px-2.5 text-xs font-medium transition-colors outline-none [&_svg]:pointer-events-none",
    "focus-visible:ring-2 focus-visible:ring-current/25",
    surface === "invert" ? "text-invert-foreground" : "text-foreground"
  )
}

function ctaGhostClass(surface: NotifySurface) {
  return surface === "invert"
    ? "border-border/10 bg-background/10 hover:bg-background/20"
    : "border-border/80 bg-background hover:bg-muted"
}

function stopSwipe(event: ReactPointerEvent<HTMLButtonElement>) {
  event.stopPropagation()
}

function formatDetailLine(item: ApiErrorDetail): string {
  const parts: string[] = []
  if (item.target) parts.push(`${item.target}: `)
  if (item.message) parts.push(item.message)
  if (item.code) parts.push(` (${item.code})`)
  return parts.join("")
}

function buildCopyText(
  options: AppNotifyOptions,
  detailsLabel: string
): string {
  const explicit =
    typeof options.copyable === "object" ? options.copyable.text : undefined
  if (explicit) return explicit

  const detailBlock = options.errorDetails?.length
    ? [detailsLabel, ...options.errorDetails.map(formatDetailLine)].join("\n")
    : undefined

  return [options.title, options.description, detailBlock]
    .filter(Boolean)
    .join("\n")
}

/**
 * `iconSource` là dữ liệu icon Hugeicons nên đi qua AppHugeIcon; `icon` là
 * ReactNode tùy chỉnh nên render thẳng. `iconSource` thắng khi cả hai cùng có.
 */
function renderIcon(
  icon: AppNotifyOptions["icon"],
  iconSource: AppNotifyOptions["iconSource"],
  iconClassName: string | undefined,
  tone: NotifyTone
): ReactNode {
  if (iconSource != null) {
    return (
      <AppHugeIcon
        icon={iconSource}
        className={cn("size-3.5", iconClassName)}
        aria-hidden="true"
      />
    )
  }
  if (icon != null) {
    if (
      typeof icon === "function" ||
      (typeof icon === "object" &&
        !Array.isArray(icon) &&
        "$$typeof" in icon &&
        !("props" in icon))
    ) {
      return (
        <AppHugeIcon
          icon={icon as LucideIcon}
          className="size-3.5"
          aria-hidden="true"
        />
      )
    }
    return icon
  }
  return (
    <AppHugeIcon
      icon={TONE_ICON[tone]}
      className="size-3.5"
      aria-hidden="true"
    />
  )
}

// ─── AppNotifyCard ───────────────────────────────────────────────────────────

export interface AppNotifyCardProps extends AppNotifyOptions {
  tone?: NotifyTone
  /** Thời lượng dùng cho thanh đếm ngược; bỏ qua nếu không hữu hạn. */
  countdown?: number
  onDismiss?: () => void
}

export function AppNotifyCard({
  title,
  description,
  tone = "info",
  surface = "plain",
  icon,
  iconSource,
  iconClassName,
  dismissible = true,
  action,
  cancel,
  copyable,
  errorDetails,
  countdown,
  onDismiss,
  className,
}: AppNotifyCardProps) {
  const [copied, setCopied] = useState(false)
  const [detailsOpen, setDetailsOpen] = useState(false)
  const [paused, setPaused] = useState(false)

  const hasDetails = Boolean(errorDetails?.length)
  const showCopy =
    copyable === undefined ? tone === "error" : copyable !== false
  const copyText = buildCopyText(
    { title, description, copyable, errorDetails },
    labels.errorDetails
  )

  const handleCopy = useCallback(async () => {
    if (!copyText) return
    try {
      await navigator.clipboard.writeText(copyText)
      setCopied(true)
      window.setTimeout(() => setCopied(false), 2_000)
    } catch {
      setCopied(false)
    }
  }, [copyText])

  const runAction = (entry: NotifyAction) => {
    entry.onClick?.()
    if (!entry.keepOpen) onDismiss?.()
  }

  const showBar =
    countdown != null && Number.isFinite(countdown) && countdown > 0

  return (
    <div
      role={tone === "error" ? "alert" : "status"}
      aria-live={tone === "error" ? "assertive" : "polite"}
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      className={cn(CARD_CLASS, SURFACE_CLASS[surface], className)}
    >
      <div className="flex items-start gap-3">
        <span
          className={cn(
            "flex size-6 shrink-0 items-center justify-center rounded-full",
            TONE_BADGE[tone]
          )}
        >
          {renderIcon(icon, iconSource, iconClassName, tone)}
        </span>

        <div className="min-w-0 flex-1">
          <div className="flex items-start justify-between gap-2">
            <p className="min-w-0 flex-1 text-sm leading-5 font-semibold tracking-tight select-text">
              {title}
            </p>
            {showCopy || dismissible ? (
              <div className="-mt-0.5 flex shrink-0 items-center gap-1">
                {showCopy ? (
                  <button
                    type="button"
                    aria-label={copied ? labels.copied : labels.copy}
                    title={copied ? labels.copied : labels.copy}
                    onPointerDown={stopSwipe}
                    onClick={() => void handleCopy()}
                    className={iconButtonClass(surface)}
                  >
                    {copied ? (
                      <AppHugeIcon
                        icon="Tick01Icon"
                        className="size-3.5 stroke-[2.5] text-success"
                        aria-hidden="true"
                      />
                    ) : (
                      <AppHugeIcon
                        icon="Copy01Icon"
                        className="size-3.5"
                        aria-hidden="true"
                      />
                    )}
                  </button>
                ) : null}
                {dismissible ? (
                  <button
                    type="button"
                    aria-label={labels.dismiss}
                    title={labels.dismiss}
                    onPointerDown={stopSwipe}
                    onClick={onDismiss}
                    className={iconButtonClass(surface)}
                  >
                    <AppHugeIcon
                      icon="Cancel01Icon"
                      className="size-3.5 stroke-[2.5]"
                      aria-hidden="true"
                    />
                  </button>
                ) : null}
              </div>
            ) : null}
          </div>

          {description ? (
            <p
              className={cn(
                "mt-1 text-sm leading-5 select-text",
                mutedTextClass(surface)
              )}
            >
              {description}
            </p>
          ) : null}

          {hasDetails ? (
            <button
              type="button"
              aria-expanded={detailsOpen}
              onPointerDown={stopSwipe}
              onClick={() => setDetailsOpen((open) => !open)}
              className={cn(
                "mt-2 inline-flex cursor-pointer items-center gap-1.5 rounded-md border px-2 py-0.5 text-xs font-medium transition-colors outline-none [&_svg]:pointer-events-none",
                ctaGhostClass(surface),
                surface === "invert"
                  ? "text-invert-foreground"
                  : "text-foreground"
              )}
            >
              <span>{labels.errorDetails}</span>
              <span
                className={cn(
                  "inline-flex min-w-4 items-center justify-center rounded-full px-1.5 py-0.5 text-3xs leading-none font-bold",
                  TONE_BADGE[tone]
                )}
              >
                {errorDetails?.length}
              </span>
              <AppHugeIcon
                icon="ArrowDown01Icon"
                className={cn(
                  "size-3 stroke-[2.25] transition-transform duration-200",
                  detailsOpen && "rotate-180"
                )}
                aria-hidden="true"
              />
            </button>
          ) : null}
        </div>
      </div>

      {detailsOpen && hasDetails ? (
        <>
          <Separator className={hairlineClass(surface)} />
          <div
            className={cn(
              "max-h-40 space-y-1 overflow-y-auto font-mono text-xs leading-relaxed select-text",
              mutedTextClass(surface)
            )}
          >
            {errorDetails?.map((item, index) => (
              <p key={`${item.code ?? "err"}-${item.target ?? index}`}>
                {item.target ? (
                  <span
                    className={
                      surface === "invert"
                        ? "text-invert-foreground"
                        : "text-foreground"
                    }
                  >
                    {item.target}
                    {" — "}
                  </span>
                ) : null}
                {item.message}
                {item.code ? ` (${item.code})` : null}
              </p>
            ))}
          </div>
        </>
      ) : null}

      {action || cancel ? (
        <div className="flex gap-2">
          {cancel ? (
            <button
              type="button"
              onPointerDown={stopSwipe}
              onClick={() => runAction(cancel)}
              className={cn(
                ctaBaseClass(surface),
                ctaGhostClass(surface),
                "flex-1"
              )}
            >
              {cancel.label}
            </button>
          ) : null}
          {action ? (
            <button
              type="button"
              onPointerDown={stopSwipe}
              onClick={() => runAction(action)}
              className={cn(
                ctaBaseClass(surface),
                TONE_CTA[action.tone ?? tone],
                cancel && "flex-1"
              )}
            >
              {action.label}
            </button>
          ) : null}
        </div>
      ) : null}

      {showBar ? (
        <div
          className={cn(
            "pointer-events-none absolute inset-x-0 bottom-0 h-0.5 overflow-hidden",
            trackClass(surface)
          )}
          aria-hidden="true"
        >
          <div
            className={cn("h-full origin-left", TONE_BAR[tone])}
            style={{
              animation: `inline-alert-progress ${countdown}ms linear forwards`,
              animationPlayState: paused ? "paused" : "running",
            }}
          />
        </div>
      ) : null}
    </div>
  )
}

// ─── AppNotifyProgressCard ───────────────────────────────────────────────────

export interface AppNotifyProgressCardProps {
  title: string
  description?: string
  value: number
  tone?: NotifyTone
  surface?: NotifySurface
  icon?: AppNotifyOptions["icon"]
  /** Icon Hugeicons — ưu tiên hơn `icon`. */
  iconSource?: AppIconSource
  /** Class bổ sung cho icon render từ `iconSource` (vd. `animate-spin`). */
  iconClassName?: string
  dismissible?: boolean
  onDismiss?: () => void
  className?: string
}

export function AppNotifyProgressCard({
  title,
  description,
  value,
  tone = "info",
  surface = "plain",
  icon,
  iconSource,
  iconClassName,
  dismissible = false,
  onDismiss,
  className,
}: AppNotifyProgressCardProps) {
  const clamped = Math.max(0, Math.min(100, Math.round(value)))

  return (
    <div className={cn(CARD_CLASS, SURFACE_CLASS[surface], className)}>
      <div className="flex items-center gap-3">
        <span
          className={cn(
            "flex size-6 shrink-0 items-center justify-center rounded-full",
            TONE_BADGE[tone]
          )}
        >
          {renderIcon(icon, iconSource, iconClassName, tone)}
        </span>
        <div className="min-w-0 flex-1">
          <p className="truncate text-sm leading-5 font-semibold tracking-tight">
            {title}
          </p>
          {description ? (
            <p className={cn("text-xs leading-5", mutedTextClass(surface))}>
              {description}
            </p>
          ) : null}
        </div>
        <span
          className={cn(
            "shrink-0 text-xs tabular-nums",
            mutedTextClass(surface)
          )}
        >
          {clamped}%
        </span>
        {dismissible ? (
          <button
            type="button"
            aria-label={labels.dismiss}
            onPointerDown={stopSwipe}
            onClick={onDismiss}
            className={iconButtonClass(surface)}
          >
            <AppHugeIcon
              icon="Cancel01Icon"
              className="size-3.5 stroke-[2.5]"
              aria-hidden="true"
            />
          </button>
        ) : null}
      </div>

      <div
        role="progressbar"
        aria-label={title}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={clamped}
        className={cn(
          "h-1.5 w-full overflow-hidden rounded-full",
          trackClass(surface)
        )}
      >
        <div
          className={cn(
            "h-full rounded-full transition-[width] duration-300 ease-out",
            TONE_BAR[tone]
          )}
          style={{ width: `${clamped}%` }}
        />
      </div>
    </div>
  )
}

// ─── Imperative API ──────────────────────────────────────────────────────────

let seq = 0
function nextId(prefix = "notify"): NotifyId {
  seq += 1
  return `ef-${prefix}-${Date.now().toString(36)}-${seq}`
}

function emit(tone: NotifyTone, options: AppNotifyOptions): NotifyId {
  warnIfUnconfigured()

  // Luôn truyền id cụ thể: `toast.custom` làm `create({ id, ...data })`, id
  // undefined trong data sẽ ghi đè id đã resolve và `dismiss(id)` bắn trượt.
  const id = options.id ?? nextId()
  const duration = resolveDuration(tone, options)
  const surface = options.surface ?? defaults.surface
  const dismiss = () => {
    toast.dismiss(id)
    options.onDismiss?.()
  }

  toast.custom(
    () => (
      <AppNotifyCard
        {...options}
        tone={tone}
        surface={surface}
        countdown={duration}
        onDismiss={dismiss}
      />
    ),
    { id, position: options.position ?? defaults.position, duration }
  )

  return id
}

export const notifySuccess = (options: AppNotifyOptions) =>
  emit("success", options)
export const notifyError = (options: AppNotifyOptions) => {
  const { errorCode, description, ...rest } = options
  return emit("error", {
    ...rest,
    description: errorCode
      ? formatErrorToastDescription(errorCode, description)
      : description,
    errorDetails: options.errorDetails,
  })
}
export const notifyWarning = (options: AppNotifyOptions) =>
  emit("warning", options)
export const notifyInfo = (options: AppNotifyOptions) => emit("info", options)

export type NotifyLoadingOptions = Omit<
  AppNotifyOptions,
  "duration" | "tone"
> & {
  /** Nhãn nút huỷ; hiện nút khi có `onCancel`. */
  cancelLabel?: string
  onCancel?: () => void
}

export function notifyLoading(options: NotifyLoadingOptions): NotifyId {
  warnIfUnconfigured()

  const { cancelLabel, onCancel, ...rest } = options
  const id = options.id ?? nextId("loading")
  const surface = options.surface ?? defaults.surface
  const dismiss = () => {
    toast.dismiss(id)
    options.onDismiss?.()
  }

  toast.custom(
    () => (
      <AppNotifyCard
        {...rest}
        tone="neutral"
        surface={surface}
        dismissible={rest.dismissible ?? false}
        iconSource="Loading03Icon"
        iconClassName="animate-spin"
        cancel={
          onCancel
            ? { label: cancelLabel ?? labels.cancel, onClick: onCancel }
            : undefined
        }
        onDismiss={dismiss}
      />
    ),
    {
      id,
      position: options.position ?? defaults.position,
      duration: Number.POSITIVE_INFINITY,
    }
  )

  return id
}

type PromiseMessage<T> = AppNotifyOptions | ((value: T) => AppNotifyOptions)

function resolveMessage<T>(
  message: PromiseMessage<T>,
  value: T
): AppNotifyOptions {
  return typeof message === "function" ? message(value) : message
}

/**
 * loading → success/error trên cùng một toast id.
 *
 * Tự cài thay vì dùng `toast.promise`: sonner bọc promise trong chrome mặc định
 * của nó, phá surface invert. Lỗi được ném lại để caller vẫn xử lý được.
 */
export async function notifyPromise<T>(
  input: Promise<T> | (() => Promise<T>),
  handlers: {
    loading: NotifyLoadingOptions
    success: PromiseMessage<T>
    error: PromiseMessage<unknown>
  }
): Promise<T> {
  const id = notifyLoading({ ...handlers.loading, id: handlers.loading.id })

  try {
    const data = await (typeof input === "function" ? input() : input)
    notifySuccess({ ...resolveMessage(handlers.success, data), id })
    return data
  } catch (error) {
    notifyError({ ...resolveMessage(handlers.error, error), id })
    throw error
  }
}

/**
 * Sugar trên `notify.promise` cho React Query mutation: loading → success/error
 * trên cùng một toast id. Cache side-effect (`onMutate`/`onError` rollback/
 * `onSettled` invalidate) vẫn ở hook — chỉ UX layer đi qua đây.
 */
type MutationLike<TVariables> = {
  mutateAsync: (variables: TVariables) => Promise<unknown>
}

type MutationTitles<TVariables> = {
  loading: string
  success: string
  error: string | ((err: unknown, variables: TVariables) => string)
}

export function notifyMutation<TVariables>(
  mutation: MutationLike<TVariables>,
  variables: TVariables,
  titles: MutationTitles<TVariables>
): Promise<unknown> {
  return notifyPromise(() => mutation.mutateAsync(variables), {
    loading: { title: titles.loading, dismissible: false },
    success: () => ({ title: titles.success }),
    error: (err) => ({
      title:
        typeof titles.error === "function"
          ? titles.error(err, variables)
          : titles.error,
    }),
  })
}

export type NotifyProgressOptions = Omit<
  AppNotifyProgressCardProps,
  "value" | "onDismiss"
> & {
  id?: NotifyId
  position?: NotifyPosition
  value?: number
}

export type NotifyProgressHandle = {
  id: NotifyId
  update: (value: number, patch?: Partial<NotifyProgressOptions>) => void
  done: (options: AppNotifyOptions) => void
  fail: (options: AppNotifyOptions) => void
  dismiss: () => void
}

/**
 * Toast tiến độ cập nhật theo id. Không tự quản interval — caller gọi
 * `update`/`done`/`fail` rồi tự dọn timer của mình.
 */
export function notifyProgress(
  options: NotifyProgressOptions
): NotifyProgressHandle {
  warnIfUnconfigured()

  const id = options.id ?? nextId("progress")
  const position = options.position ?? defaults.position
  let state: NotifyProgressOptions & { value: number } = {
    ...options,
    surface: options.surface ?? defaults.surface,
    value: options.value ?? 0,
  }

  const render = () => {
    toast.custom(
      () => (
        <AppNotifyProgressCard {...state} onDismiss={() => toast.dismiss(id)} />
      ),
      { id, position, duration: Number.POSITIVE_INFINITY }
    )
  }

  render()

  return {
    id,
    update: (value, patch) => {
      state = { ...state, ...patch, value }
      render()
    },
    done: (result) => notifySuccess({ duration: "short", ...result, id }),
    fail: (result) => notifyError({ ...result, id }),
    dismiss: () => toast.dismiss(id),
  }
}

export function notifyCustom(
  render: (id: NotifyId) => ReactElement,
  options?: {
    id?: NotifyId
    position?: NotifyPosition
    duration?: number | NotifyDurationPreset
  }
): NotifyId {
  const id = options?.id ?? nextId("custom")
  const duration =
    typeof options?.duration === "string"
      ? DURATION_PRESETS[options.duration]
      : options?.duration

  toast.custom(() => render(id), {
    id,
    position: options?.position ?? defaults.position,
    duration,
  })

  return id
}

export const notifyDismiss = (id?: NotifyId) => toast.dismiss(id)

// ─── API lỗi ─────────────────────────────────────────────────────────────────

function readErrorCode(error: unknown): string | undefined {
  if (error instanceof ApiRequestError) return error.code
  if (
    error instanceof Error &&
    "code" in error &&
    typeof (error as { code: unknown }).code === "string"
  ) {
    return (error as { code: string }).code
  }
  return undefined
}

/**
 * Giữ lại dòng chi tiết đọc được; bỏ những dòng chỉ chứa mã máy hoặc lặp lại
 * message chính. Dùng khi call site tự map message theo nghiệp vụ nhưng vẫn
 * muốn hiện panel chi tiết.
 */
export function pickErrorDetails(
  error: unknown,
  primary: string
): ApiErrorDetail[] | undefined {
  if (!(error instanceof ApiRequestError) || error.errors.length === 0)
    return undefined
  return usableDetails(error.errors, primary)
}

function usableDetails(
  details: ApiErrorDetail[],
  primary: string
): ApiErrorDetail[] | undefined {
  const rows = details
    .map((item) => {
      const message = resolveUserFacingApiMessage(item.code, item.message, "")
      if (!message || message === primary || isBeErrorCodeToken(message))
        return null
      return {
        ...item,
        message,
        code: isBeErrorCodeToken(item.code) ? undefined : item.code,
      } as ApiErrorDetail
    })
    .filter((item): item is ApiErrorDetail => item != null)

  return rows.length > 0 ? rows : undefined
}

/**
 * Toast lỗi từ exception: title = ngữ cảnh thao tác, description = message BE
 * đã map. Không đẩy mã máy (`Common.Error.*`) ra làm nội dung chính.
 */
export function notifyErrorFromException(
  error: unknown,
  fallback: string,
  options?: Omit<AppNotifyOptions, "title" | "description" | "errorDetails">
): NotifyId {
  const code = readErrorCode(error)
  const raw =
    error instanceof ApiRequestError
      ? error.message.trim() || error.errors[0]?.message?.trim() || ""
      : error instanceof Error
        ? error.message.trim()
        : ""

  const description = resolveUserFacingApiMessage(code, raw, fallback)
  const errorDetails = pickErrorDetails(error, description)

  return notifyError({
    ...options,
    title: fallback,
    description: description !== fallback ? description : undefined,
    errorDetails,
  })
}

// ─── Locale bridge ───────────────────────────────────────────────────────────

/**
 * Nạp label từ messages vào config. Đặt trong cây đã key theo locale
 * (`src/providers/root-providers.tsx`) để đổi ngôn ngữ thì nạp lại.
 *
 * Gọi ngay trong thân component chứ không qua `useEffect`: toast bắn trong lần
 * render đầu của cây con sẽ đọc label trước khi effect kịp chạy.
 */
export function AppNotifyLocaleBridge() {
  if (m["common.toastDismissSuccess"]()) {
    configureAppNotify({
      labels: {
        dismiss: m["common.toastDismissSuccess"](),
        copy: m["common.toastCopyLabel"](),
        copied: m["common.toastCopied"](),
        errorDetails: m["common.toastErrorDetailLabel"](),
        retry: m["common.errorRetry"](),
        cancel: m["common.cancel"](),
      },
    })
  }

  return null
}

// ─── Namespace ───────────────────────────────────────────────────────────────

const notify = {
  success: notifySuccess,
  error: notifyError,
  warning: notifyWarning,
  info: notifyInfo,
  loading: notifyLoading,
  promise: notifyPromise,
  mutation: notifyMutation,
  progress: notifyProgress,
  custom: notifyCustom,
  dismiss: notifyDismiss,
  fromException: notifyErrorFromException,
  configure: configureAppNotify,
}

export default notify
export { notify }
