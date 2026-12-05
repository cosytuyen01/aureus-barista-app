/**
 * App button family.
 *
 * ButtonApp — base: loading + icon + sweep animation. Không preset/intent.
 * ButtonApp     — preset + intent, giữ nguyên API cũ cho call site hiện có.
 * ButtonAdd     — ButtonApp với icon Plus mặc định.
 * ButtonAddRow  — ButtonAdd dạng hàng trải rộng, cho `renderAppendRow`.
 * ButtonIntent  — ButtonApp với intent color; không hỗ trợ gradient.
 *
 * ButtonApp và ButtonApp là hai render block độc lập theo thiết kế.
 * Khi đổi animation hoặc loading behaviour phải sửa cả hai; SWEEP_CLASS và
 * các style map là hằng số dùng chung để hạn chế drift.
 */

import { Button, buttonVariants } from "@/components/ui/button"
import { AppLink } from "@/components/navigation/app-link"
import { AppTooltip } from "../data-display/app-tooltip"
import { Spinner } from "@/components/ui/spinner"
import StatusDialog from "../feedback/status-dialog"
import { cn } from "@/lib/utils"
import { cva, type VariantProps } from "class-variance-authority"
import { memo, useState } from "react"
import AppHugeIcon, { type AppIconSource } from "./app-huge-icon"
import { m } from "@/lib/i18n"

// ─── Types ────────────────────────────────────────────────────────────────────

export type ButtonPreset =
  "add" | "edit" | "save" | "gradient" | "excel" | "filter" | "refresh"

export type ButtonIntentTone = "success" | "warning" | "destructive" | "info"

type ButtonVariantProps = VariantProps<typeof buttonVariants>

export interface ButtonAppProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  /** Show loading spinner with optional text. */
  loading?: boolean
  /** Text to display while loading. */
  loadingText?: string
  /** Leading icon. */
  icon?: AppIconSource
  isGradient?: boolean
  /**
   * Bật confirm dialog trước khi gọi `onConfirm`. Click thường mở `StatusDialog`
   * variant `error`; bấm "Xác nhận" mới chạy `onConfirm`. `onClick` chỉ chạy khi
   * KHÔNG bật confirm — để caller vẫn dùng `onClick` cho action không cần xác nhận.
   */
  needsConfirm?: boolean
  /** Callback chạy SAU khi user xác nhận. Bỏ trống → fallback về `onClick`. */
  onConfirm?: () => void | Promise<void>
  /** Tiêu đề confirm. Mặc định m["common.confirmActionTitle"]() */
  confirmTitle?: React.ReactNode
  /** Mô tả confirm. Tùy chọn. */
  confirmDescription?: React.ReactNode
  /** Nhãn nút confirm. Mặc định "Xác nhận". */
  confirmLabel?: string
  /** Nhãn nút huỷ. Mặc định dict.common.cancel / "Huỷ bỏ". */
  cancelLabel?: string
  asChild?: boolean
  /** Văn bản loading trong dialog. Mặc định m["common.processing"](). */
  confirmLoadingText?: string
}

export interface ButtonIntentProps extends ButtonAppProps {
  /** Intent color for status indication. */
  intent: ButtonIntentTone
}

// ─── Shared style tokens ──────────────────────────────────────────────────────

const SWEEP_CLASS =
  'select-none cursor-pointer relative isolate overflow-hidden transition-all hover:-translate-y-0.5 before:content-[""] before:absolute before:left-0 before:top-0 before:h-full before:w-0 before:bg-white before:opacity-10 before:-z-10 before:transition-all before:duration-400 before:ease-[cubic-bezier(.165,.84,.44,1)] hover:before:left-auto hover:before:right-0 hover:before:w-full'

export const GRADIENT_CLASS =
  "bg-gradient-to-b from-primary to-brand-secondary text-white backdrop-blur-2xl"

/**
 * Size CSS riêng cho ButtonApp/ButtonApp — tách khỏi `buttonVariants` của
 * shadcn (src/components/ui/button.tsx) để chỉnh sửa mà KHÔNG đụng vào Button
 * gốc dùng chung toàn app. Giữ nguyên bộ key size để tương thích prop `size`
 * của Button; sửa giá trị class bên dưới để tuỳ biến chiều cao/padding/icon.
 */
const ButtonAppSize = cva("", {
  variants: {
    size: {
      default:
        "h-7 gap-1 px-2 text-xs/relaxed has-data-[icon=inline-end]:pr-1.5 has-data-[icon=inline-start]:pl-1.5 [&_svg:not([class*='size-'])]:size-3.5",
      xs: "h-6 gap-1 rounded-sm px-2 text-3xs has-data-[icon=inline-end]:pr-1.5 has-data-[icon=inline-start]:pl-1.5 [&_svg:not([class*='size-'])]:size-2.5",
      sm: "h-7 gap-1 px-2 text-xs/relaxed has-data-[icon=inline-end]:pr-1.5 has-data-[icon=inline-start]:pl-1.5 [&_svg:not([class*='size-'])]:size-3",
      lg: "h-9 gap-1.5 px-3 text-sm has-data-[icon=inline-end]:pr-2.5 has-data-[icon=inline-start]:pl-2.5 [&_svg:not([class*='size-'])]:size-5",
      icon: "size-7 [&_svg:not([class*='size-'])]:size-3.5",
      "icon-xs": "size-6 rounded-sm [&_svg:not([class*='size-'])]:size-3",
      "icon-sm": "size-7 [&_svg:not([class*='size-'])]:size-3.5",
      "icon-lg": "size-9 rounded-lg [&_svg:not([class*='size-'])]:size-4.5",
    },
  },
  defaultVariants: {
    size: "lg",
  },
})

const intentOutlineClassMap: Record<ButtonIntentTone, string> = {
  success:
    "bg-green-500/10 border-green-500/50 text-green-600 dark:text-green-400 hover:bg-green-500/20",
  warning:
    "bg-amber-500/10 border-amber-500/50 text-amber-600 dark:text-amber-400 hover:bg-amber-500/20",
  destructive:
    "bg-red-500/10 border-red-500/50 text-red-600 dark:text-red-400 hover:bg-red-500/20",
  info: "bg-blue-500/10 border-blue-500/50 text-blue-600 dark:text-blue-400 hover:bg-blue-500/20",
}

const intentGhostClassMap: Record<ButtonIntentTone, string> = {
  success:
    "text-green-600 hover:text-green-700 hover:bg-green-500/10 dark:text-green-400",
  warning:
    "text-amber-600 hover:text-amber-700 hover:bg-amber-500/10 dark:text-amber-400",
  destructive:
    "text-red-600 hover:text-red-700 hover:bg-red-500/10 dark:text-red-400",
  info: "text-blue-600 hover:text-blue-700 hover:bg-blue-500/10 dark:text-blue-400",
}

const intentSolidClassMap: Record<ButtonIntentTone, string> = {
  success: "bg-green-600 text-white hover:bg-green-700",
  warning: "bg-amber-500 text-white hover:bg-amber-600",
  destructive: "bg-red-600 text-white hover:bg-red-700",
  info: "bg-blue-600 text-white hover:bg-blue-700",
}

function resolveIntentClass(
  intent: ButtonIntentTone,
  variant: ButtonVariantProps["variant"]
): string {
  if (variant === "outline") return intentOutlineClassMap[intent]
  if (variant === "ghost") return intentGhostClassMap[intent]
  return intentSolidClassMap[intent]
}

// ─── ButtonApp — base, không preset/intent ────────────────────────────────

export function ButtonApp({
  children,
  title,
  loading = false,
  loadingText = m["common.processing"](),
  icon: Icon,
  variant = "default",
  className,
  disabled,
  isGradient,
  asChild,
  size = "lg",
  onClick,
  needsConfirm = false,
  onConfirm,
  confirmTitle,
  confirmDescription,
  confirmLabel,
  cancelLabel,
  confirmLoadingText,
  ...props
}: ButtonAppProps & ButtonVariantProps) {
  const isIconSize = size?.includes("icon")
  const [confirmOpen, setConfirmOpen] = useState(false)
  const [confirmPending, setConfirmPending] = useState(false)

  const handleClick: React.MouseEventHandler<HTMLButtonElement> = (e) => {
    if (needsConfirm) {
      e.preventDefault()
      e.stopPropagation()
      setConfirmOpen(true)
      return
    }
    onClick?.(e)
  }

  const runConfirm = async () => {
    const handler =
      onConfirm ??
      (onClick as unknown as (() => void | Promise<void>) | undefined)
    if (!handler) {
      setConfirmOpen(false)
      return
    }
    try {
      setConfirmPending(true)
      await handler()
      setConfirmOpen(false)
    } catch (error) {
      setConfirmPending(false)
      throw error
    } finally {
      setConfirmPending(false)
    }
  }

  const tooltipContent = title || children
  const button = (
    <Button
      {...props}
      title={isIconSize ? undefined : title}
      asChild={asChild}
      variant={variant}
      disabled={loading || confirmPending || disabled}
      size={size}
      className={cn(
        "shadow-lg",
        variant === "default" &&
          !isGradient &&
          "text-white dark:text-primary-foreground",
        variant === "outline" &&
          "border-0 bg-card/75 text-foreground shadow-md backdrop-blur-md hover:bg-card/90 hover:text-foreground dark:bg-card/75 dark:hover:bg-card/90",
        SWEEP_CLASS,
        isGradient && GRADIENT_CLASS,
        ButtonAppSize({ size }),
        className
      )}
      onClick={handleClick}
    >
      {/* Slot chỉ gộp props vào đúng một phần tử con; bọc Fragment thì className
            rơi mất. Với asChild, icon/spinner do phần tử con tự mang. */}
      {asChild ? (
        children
      ) : loading || confirmPending ? (
        <>
          <Spinner />
          {!isIconSize && loadingText}
        </>
      ) : (
        <>
          {Icon ? <AppHugeIcon icon={Icon} aria-hidden="true" /> : null}
          {isIconSize && Icon ? (
            <span className="sr-only">{children ?? title}</span>
          ) : (
            children
          )}
        </>
      )}
    </Button>
  )

  return (
    <>
      {isIconSize && tooltipContent ? (
        <AppTooltip text={tooltipContent}>{button}</AppTooltip>
      ) : (
        button
      )}

      {needsConfirm && (
        <StatusDialog
          open={confirmOpen}
          onOpenChange={(open) => {
            if (!open && !confirmPending) setConfirmOpen(false)
          }}
          variant="error"
          title={confirmTitle ?? m["common.confirmActionTitle"]()}
          description={confirmDescription}
          confirmLabel={confirmLabel ?? m["common.confirm"]()}
          cancelLabel={cancelLabel ?? m["common.cancel"]()}
          isLoading={confirmPending}
          loadingText={confirmLoadingText ?? loadingText}
          onConfirm={runConfirm}
          onCancel={() => setConfirmOpen(false)}
        />
      )}
    </>
  )
}

// ─── Named variants ───────────────────────────────────────────────────────────

/** Nút thêm mới. Icon mặc định Plus, override qua prop `icon`. */
export const ButtonAdd = ({
  icon = "Add01Icon",
  ...props
}: ButtonAppProps & ButtonVariantProps) => (
  <ButtonApp icon={icon} isGradient {...props} />
)

/**
 * Nút "+ Thêm …" dạng hàng: trải hết bề rộng, canh trái, nền trong suốt — cho
 * `renderAppendRow` của `DataTable` hoặc cuối một danh sách. Bỏ hiệu ứng nhấc
 * và vệt quét của `ButtonApp`: nút nằm trong ô bảng, nhấc lên là lệch khỏi
 * đường kẻ hàng.
 */
export const ButtonAddRow = ({
  icon = "Add01Icon",
  className,
  size = "lg",
  ...props
}: ButtonAppProps & ButtonVariantProps) => (
  <ButtonApp
    type="button"
    icon={icon}
    size={size}
    className={cn(
      "h-9 w-full justify-start rounded-none px-3 font-normal",
      "transition-colors duration-150 hover:translate-y-0",
      "focus-visible:bg-muted/60 focus-visible:text-foreground",
      className
    )}
    {...props}
  />
)

export const ButtonCancel = ({
  ...props
}: ButtonAppProps & ButtonVariantProps) => {
  return (
    <ButtonApp type="button" variant="outline" {...props}>
      {m["common.cancel"]()}
    </ButtonApp>
  )
}

export const ButtonSend = ({
  icon = "MailSend01Icon",
  ...props
}: ButtonAppProps & ButtonVariantProps) => <ButtonApp icon={icon} {...props} />

export function ButtonViewAll({
  href,
  icon = "ArrowRight02Icon",
  children = m["common.viewAll"](),
  size = "sm",
  ...props
}: ButtonVariantProps &
  Pick<ButtonAppProps, "icon" | "children" | "className" | "title"> & {
    href: string
  }) {
  return (
    <ButtonApp asChild size={size} {...props}>
      <AppLink href={href}>
        {children}
        <AppHugeIcon icon={icon} aria-hidden="true" />
      </AppLink>
    </ButtonApp>
  )
}

export const ButtonConfirm = ({
  icon = "CheckIcon",
  ...props
}: ButtonAppProps & ButtonVariantProps) => (
  <ButtonApp isGradient icon={icon} {...props} />
)
export const ButtonBack = ({
  icon = "ArrowLeft02Icon",
  children,
  ...props
}: ButtonAppProps & ButtonVariantProps) => (
  <ButtonApp isGradient icon={icon} {...props}>
    {children ?? m["common.back"]()}
  </ButtonApp>
)

interface ButtonSaveProps {
  isEdit?: boolean
}

export const ButtonSave = ({
  icon = "FloppyDiskIcon",
  isEdit,
  ...props
}: ButtonSaveProps & ButtonAppProps & ButtonVariantProps) => (
  <ButtonApp icon={icon} isGradient {...props}>
    {props.children ?? (isEdit ? m["common.save"]() : m["common.addNew"]())}
  </ButtonApp>
)

export const ButtonEdit = ({
  icon = "PencilEdit02Icon",
  ...props
}: ButtonAppProps & ButtonVariantProps) => (
  <ButtonIntent intent="success" icon={icon} {...props} />
)

/** Nút theo intent màu trạng thái. Không hỗ trợ gradient. */
export const ButtonIntent = ({
  intent,
  variant,
  className,
  ...props
}: ButtonIntentProps & ButtonVariantProps) => (
  <ButtonApp
    variant={variant}
    className={cn(resolveIntentClass(intent, variant), className)}
    {...props}
  />
)

export default memo(ButtonApp)
