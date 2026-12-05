import { memo, type ReactNode } from "react"
import { cn } from "@/lib"
import AppHugeIcon, { IconName } from "@/components/general/app-huge-icon"

import PingIndicator from "../feedback/ping-indicator"

/**
 * BadgeStatus — Badge trạng thái nghiệp vụ đồng bộ trên toàn hệ thống.
 *
 *  ▸ Cách dùng khuyến nghị: truyền `status` là CODE khai báo trong `STATUS_CONFIG`
 *    → icon / color / label lấy tự động.
 *      ```tsx
 *      <BadgeStatus status="WEBHOOK_FAILED" />
 *      ```
 *
 *  ▸ Cách dùng freeform (không phải trạng thái nghiệp vụ):
 *      ```tsx
 *      <BadgeStatus variant="success">500.000 VNĐ</BadgeStatus>
 *      ```
 *
 *  ▸ Có thể override icon / label riêng lẻ:
 *      ```tsx
 *      <BadgeStatus status="MERCHANT_LOCKED" icon="CircleLock01Icon" />
 *      ```
 */
export type BadgeStatusType =
  | "info"
  | "warning"
  | "success"
  | "closed"
  | "reprocess"
  | "cancelled"
  | "error"
  | "neutral"
  | "primary"
  | "violet"
  | "cyan"
  | "orange"
  | "pink"

export type BadgeToneStyle = "ghost" | "outline" | "light" | "default" | "dot"

export interface StatusConfig {
  key: BadgeStatusType
  icon: IconName
  name: string
}

/* ============================================================================
 * STATUS CONFIG — Nguồn sự thật DUY NHẤT cho toàn bộ badge trạng thái nghiệp vụ
 * ---------------------------------------------------------------------------
 *   • Mỗi entry được đánh khoá bằng `CODE` dạng chữ hoa (ví dụ: WEBHOOK_FAILED).
 *   • Icon, màu (key/variant) và label (name) đều khai báo tại đây một lần duy nhất.
 *   • Ở feature (transactions, wallets, webhooks…) chỉ giữ map nhỏ để dịch giá trị
 *     API (số / chuỗi thô) sang CODE, sau đó truyền vào `<BadgeStatus status={CODE} />`.
 * ==========================================================================*/

export const STATUS_CONFIG = {
  // ─── Chung ───────────────────────────────────────────────────────────────
  ACTIVE: {
    key: "success",
    icon: "dot" as IconName,
    name: "Đang hoạt động",
  },
  INACTIVE: {
    key: "neutral",
    icon: "dot" as IconName,
    name: "Ngừng hoạt động",
  },

  // ─── Tình trạng quỹ (wallets HEALTH_STATUS_MAP) ──────────────────────────
  HEALTH_GREEN: {
    key: "success",
    icon: "CheckmarkCircle02Icon",
    name: "Tốt",
  },
  HEALTH_YELLOW: {
    key: "warning",
    icon: "Alert02Icon",
    name: "Cần chú ý",
  },
  HEALTH_RED: {
    key: "error",
    icon: "AlertCircleIcon",
    name: "Báo động",
  },
} as const satisfies Record<string, StatusConfig>

export type StatusCode = keyof typeof STATUS_CONFIG

/** Bảng class Tailwind cho từng tone của badge. */
export const BADGE_STATUS_CLASSES: Record<BadgeStatusType, string> = {
  success:
    "border-emerald-200 bg-emerald-100 text-emerald-700 hover:bg-emerald-100/80",
  warning: "border-amber-200 bg-amber-100 text-amber-700 hover:bg-amber-100/80",
  error: "border-rose-200 bg-rose-100 text-rose-700 hover:bg-rose-100/80",
  info: "border-blue-200 bg-blue-100 text-blue-700 hover:bg-blue-100/80",
  neutral: "border-slate-200 bg-slate-100 text-slate-700 hover:bg-slate-100/80",
  closed: "border-slate-300 bg-slate-200 text-slate-800 hover:bg-slate-200/80",
  reprocess:
    "border-indigo-200 bg-indigo-100 text-indigo-700 hover:bg-indigo-100/80",
  cancelled: "border-rose-200 bg-rose-100 text-rose-700 hover:bg-rose-100/80",
  primary: "border-primary/20 bg-primary/10 text-primary hover:bg-primary/20",
  violet:
    "border-violet-200 bg-violet-100 text-violet-700 hover:bg-violet-100/80 dark:border-violet-800 dark:bg-violet-950 dark:text-violet-300 dark:hover:bg-violet-900",
  cyan: "border-cyan-200 bg-cyan-100 text-cyan-700 hover:bg-cyan-100/80 dark:border-cyan-800 dark:bg-cyan-950 dark:text-cyan-300 dark:hover:bg-cyan-900",
  orange:
    "border-orange-200 bg-orange-100 text-orange-700 hover:bg-orange-100/80 dark:border-orange-800 dark:bg-orange-950 dark:text-orange-300 dark:hover:bg-orange-900",
  pink: "border-pink-200 bg-pink-100 text-pink-700 hover:bg-pink-100/80 dark:border-pink-800 dark:bg-pink-950 dark:text-pink-300 dark:hover:bg-pink-900",
}

/** Ghost tone — chỉ giữ màu text (và icon), không bg, không border. */
export const BADGE_STATUS_GHOST_CLASSES: Record<BadgeStatusType, string> = {
  success: "text-emerald-700",
  warning: "text-amber-700",
  error: "text-rose-700",
  info: "text-blue-700",
  neutral: "text-slate-700",
  closed: "text-slate-800",
  reprocess: "text-indigo-700",
  cancelled: "text-rose-700",
  primary: "text-primary",
  violet: "text-violet-700 dark:text-violet-300",
  cyan: "text-cyan-700 dark:text-cyan-300",
  orange: "text-orange-700 dark:text-orange-300",
  pink: "text-pink-700 dark:text-pink-300",
}

/** Light tone — bg + text, không border. */
export const BADGE_STATUS_LIGHT_CLASSES: Record<BadgeStatusType, string> = {
  success: "bg-emerald-100 text-emerald-700",
  warning: "bg-amber-100 text-amber-700",
  error: "bg-rose-100 text-rose-700",
  info: "bg-blue-100 text-blue-700",
  neutral: "bg-slate-100 text-slate-700",
  closed: "bg-slate-200 text-slate-800",
  reprocess: "bg-indigo-100 text-indigo-700",
  cancelled: "bg-rose-100 text-rose-700",
  primary: "bg-primary/10 text-primary",
  violet:
    "bg-violet-100 text-violet-700 dark:bg-violet-950 dark:text-violet-300",
  cyan: "bg-cyan-100 text-cyan-700 dark:bg-cyan-950 dark:text-cyan-300",
  orange:
    "bg-orange-100 text-orange-700 dark:bg-orange-950 dark:text-orange-300",
  pink: "bg-pink-100 text-pink-700 dark:bg-pink-950 dark:text-pink-300",
}

/** Default tone — border + bg + text, không hover. */
export const BADGE_STATUS_DEFAULT_CLASSES: Record<BadgeStatusType, string> = {
  success: "border-emerald-200 bg-emerald-100 text-emerald-700",
  warning: "border-amber-200 bg-amber-100 text-amber-700",
  error: "border-rose-200 bg-rose-100 text-rose-700",
  info: "border-blue-200 bg-blue-100 text-blue-700",
  neutral: "border-slate-200 bg-slate-100 text-slate-700",
  closed: "border-slate-300 bg-slate-200 text-slate-800",
  reprocess: "border-indigo-200 bg-indigo-100 text-indigo-700",
  cancelled: "border-rose-200 bg-rose-100 text-rose-700",
  primary: "border-primary/20 bg-primary/10 text-primary",
  violet:
    "border-violet-200 bg-violet-100 text-violet-700 dark:border-violet-800 dark:bg-violet-950 dark:text-violet-300",
  cyan: "border-cyan-200 bg-cyan-100 text-cyan-700 dark:border-cyan-800 dark:bg-cyan-950 dark:text-cyan-300",
  orange:
    "border-orange-200 bg-orange-100 text-orange-700 dark:border-orange-800 dark:bg-orange-950 dark:text-orange-300",
  pink: "border-pink-200 bg-pink-100 text-pink-700 dark:border-pink-800 dark:bg-pink-950 dark:text-pink-300",
}

/** Dot tone — chỉ màu dot (dùng cho ping/list). */
export const BADGE_STATUS_DOT_CLASSES: Record<BadgeStatusType, string> = {
  success: "bg-emerald-500",
  warning: "bg-amber-500",
  error: "bg-rose-500",
  info: "bg-blue-500",
  neutral: "bg-slate-500",
  closed: "bg-slate-600",
  reprocess: "bg-indigo-500",
  cancelled: "bg-rose-500",
  primary: "bg-primary",
  violet: "bg-violet-500",
  cyan: "bg-cyan-500",
  orange: "bg-orange-500",
  pink: "bg-pink-500",
}

const FALLBACK_CONFIG: StatusConfig = {
  key: "neutral",
  icon: "HelpCircleIcon" as IconName,
  name: "—",
}

/** Tra cứu StatusConfig an toàn: trả FALLBACK khi code không hợp lệ. */
export function getStatusConfig(code?: string | null): StatusConfig {
  if (!code) return FALLBACK_CONFIG
  return (
    (STATUS_CONFIG as Record<string, StatusConfig>)[code] ?? FALLBACK_CONFIG
  )
}

/** Shortcut: lấy label hiển thị của một code (dùng cho export Excel, preview filter…). */
export function getStatusName(code?: string | null): string {
  return getStatusConfig(code).name
}

interface BadgeStatusProps {
  /** Mã trạng thái tra cứu từ STATUS_CONFIG. */
  status?: StatusCode
  /** Ghi đè tone màu (khi không dùng `status`, hoặc muốn override). */
  variant?: BadgeStatusType
  /** Style pill: ghost (default) chỉ text, outline có bg+border, light bg không border, default bg+border không hover, dot chỉ dot. */
  toneStyle?: BadgeToneStyle
  /** Ghi đè icon hiển thị. */
  icon?: IconName | "dot"
  /** Ẩn hoàn toàn icon dù config có sẵn. */
  hideIcon?: boolean
  /** Thêm bóng nhẹ cho badge. */
  isShadow?: boolean
  /** Ghi đè label; nếu không truyền sẽ lấy `name` từ STATUS_CONFIG. */
  children?: ReactNode
  className?: string
  iconSize?: number
}

const BadgeStatus = ({
  status,
  variant,
  toneStyle = "ghost",
  icon,
  hideIcon = false,
  isShadow = false,
  children,
  className,
  iconSize = 13,
}: BadgeStatusProps) => {
  const config = status ? STATUS_CONFIG[status] : undefined

  const tone: BadgeStatusType = variant ?? config?.key ?? "neutral"
  const displayIcon: IconName | "dot" | undefined = hideIcon
    ? undefined
    : (icon ?? (config?.icon as IconName | undefined))
  const displayLabel: ReactNode = children ?? config?.name ?? "—"

  const isDot =
    displayIcon === "dot" || status === "ACTIVE" || status === "INACTIVE"

  let pingVariant: "success" | "warning" | "error" | "info" | "neutral" =
    "neutral"
  if (
    ["success", "warning", "error", "info", "neutral"].includes(tone as string)
  ) {
    pingVariant = tone as "success" | "warning" | "error" | "info" | "neutral"
  } else if (tone === "cancelled") {
    pingVariant = "error"
  } else if (tone === "primary") {
    pingVariant = "success"
  }

  let toneClass = ""
  let isBareStyle = false
  switch (toneStyle) {
    case "ghost":
      toneClass = BADGE_STATUS_GHOST_CLASSES[tone]
      isBareStyle = true
      break
    case "light":
      toneClass = BADGE_STATUS_LIGHT_CLASSES[tone]
      isBareStyle = true
      break
    case "default":
      toneClass = BADGE_STATUS_DEFAULT_CLASSES[tone]
      break
    case "outline":
      toneClass = BADGE_STATUS_CLASSES[tone]
      break
    case "dot":
      toneClass = BADGE_STATUS_DOT_CLASSES[tone]
      isBareStyle = true
      break
  }

  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 rounded-full border px-2.5 py-[1px] text-xs font-semibold whitespace-nowrap shadow-none transition-colors focus:ring-2 focus:ring-ring focus:ring-offset-2 focus:outline-none",
        isBareStyle && "border-transparent",
        toneClass,
        isShadow && "shadow-sm",
        className
      )}
    >
      {isDot && !hideIcon ? (
        <PingIndicator
          variant={pingVariant}
          className={
            ["violet", "cyan", "orange", "pink"].includes(tone)
              ? cn("[&>span]:bg-current", BADGE_STATUS_GHOST_CLASSES[tone])
              : undefined
          }
          size="h-2 w-2"
          disabled={
            status === "INACTIVE" ||
            tone === "neutral" ||
            tone === "closed" ||
            tone === "primary"
          }
        />
      ) : displayIcon && displayIcon !== "dot" ? (
        <AppHugeIcon
          icon={displayIcon as IconName}
          size={iconSize}
          strokeWidth={2.5}
        />
      ) : null}
      {displayLabel}
    </span>
  )
}

export default memo(BadgeStatus)
export type { BadgeStatusProps }
