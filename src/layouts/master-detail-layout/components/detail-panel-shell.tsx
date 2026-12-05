/**
 * DetailPanelShell
 * ----------------
 * Vỏ cho ngăn chi tiết: header gọn + tabs.
 *
 * Port từ Landsoft-One-Web, giữ đúng luồng render ba nhánh của bản gốc —
 * rỗng / đang tải / đầy đủ là ba khối tách biệt, không dồn chung một biến
 * `header` rồi bật/tắt bằng điều kiện — với các điều chỉnh cho Eco:
 *
 * 1. KHÔNG tách class ra một object dùng chung kiểu `adminPageStyles` như bản
 *    gốc. File đó có trong repo nhưng chưa ai dùng, và các biến CSS nó tham
 *    chiếu (`--shell-card-header-background`, `--shell-card-header-border`)
 *    chưa được định nghĩa ở đâu — dùng vào thì header ra nền trong suốt,
 *    không viền. Giữ class Tailwind ngay tại chỗ, như module khác trong Eco.
 * 2. Bỏ import `sheetToneIndicators` — bản gốc khai nhưng không dùng.
 * 3. `tabs` chỉ có một mục thì render thẳng nội dung, không vẽ dải tab. Một tab
 *    đơn độc là thanh điều hướng không điều hướng đi đâu; khi có mục thứ hai
 *    dải tab tự hiện, không phải sửa gì.
 *
 * Hệ quả của việc bám đúng luồng gốc: khi `isVisible=false`, panel KHÔNG còn
 * vẽ header (icon/title/nút thu gọn) — chỉ còn đúng `emptyState`, giống hệt
 * bản gốc. Trước đây bản Eco vẽ header ngay cả lúc chưa chọn gì; giờ đổi lại
 * cho khớp tài liệu tham chiếu.
 */

import { AppImage } from "@/components/data-display/app-image"
import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"
import AppHugeIcon, {
  type AppIconSource,
} from "@/components/general/app-huge-icon"
import { DetailPanelTabs, type DetailTab } from "./detail-panel-tabs"
import { ReactNode } from "react"
import AppTitle from "@/components/general/app-title"

/** Dải nội dung header cao cố định — badge và title cùng canh theo mốc này. */
export const detailPanelHeaderRowHeightClass =
  "h-[20px] min-h-[20px] max-h-[20px]"

type PanelBadgeVariant = "success" | "warning" | "error" | "info" | "neutral"

const panelBadgeVariants: Record<PanelBadgeVariant, string> = {
  success: "border-primary/30 bg-primary/10 text-primary",
  warning:
    "border-amber-500/40 bg-amber-500/10 text-amber-700 dark:text-amber-500",
  error: "border-destructive/40 bg-destructive/10 text-destructive",
  info: "border-sky-500/40 bg-sky-500/10 text-sky-700 dark:text-sky-400",
  neutral: "border-border bg-muted text-muted-foreground",
}

export interface PanelBadgeProps {
  variant?: PanelBadgeVariant
  icon?: AppIconSource
  children: React.ReactNode
  className?: string
}

export function PanelBadge({
  variant = "neutral",
  icon: Icon,
  children,
  className,
}: PanelBadgeProps) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 rounded-sm border px-2",
        detailPanelHeaderRowHeightClass,
        "text-xs leading-none font-medium whitespace-nowrap tabular-nums",
        panelBadgeVariants[variant],
        className
      )}
    >
      {Icon && (
        <AppHugeIcon icon={Icon} size={11} className="shrink-0" aria-hidden />
      )}
      {children}
    </span>
  )
}

interface DetailPanelShellProps<T extends string> {
  icon?: AppIconSource
  title?: string
  /** Badge gọn cạnh title — dùng `<PanelBadge>`. */
  badge?: React.ReactNode
  /** Thao tác nghiệp vụ, nằm bên phải header. */
  actions?: React.ReactNode

  /** Điều khiển thu gọn, do `MasterDetailLayout` cấp. */
  isCollapsed?: boolean
  onToggle?: () => void

  tabs: readonly DetailTab<T>[]
  defaultTab: T
  activeTab?: T
  renderContent: (tabId: T) => React.ReactNode
  onTabChange?: (tabId: T) => void

  emptyState?: React.ReactNode
  isVisible?: boolean
  isLoading?: boolean
  backgroundSrc?: string
  className?: string
}

function DefaultEmptyState() {
  return (
    <div className="flex h-full min-h-20 items-center justify-center text-xs text-muted-foreground">
      Chọn một mục để xem chi tiết
    </div>
  )
}

export function DetailPanelShell<T extends string>({
  icon: Icon,
  title,
  badge,
  actions,
  isCollapsed = false,
  onToggle,
  tabs,
  defaultTab,
  activeTab,
  renderContent,
  onTabChange,
  emptyState,
  isVisible = true,
  isLoading,
  className,
  backgroundSrc,
}: DetailPanelShellProps<T>) {
  // Chưa có gì để hiện chi tiết — không có title/icon thật để vẽ header, nên
  // không vẽ header. Khớp nhánh đầu của bản gốc: chỉ còn `emptyState`.
  if (!isVisible && !isLoading) {
    return (
      <div className={cn("h-full", className)}>
        {emptyState ?? <DefaultEmptyState />}
      </div>
    )
  }

  // Đang tải — header là khối skeleton riêng (không phải header thật với
  // title rỗng), tách hẳn khỏi nhánh render đầy đủ bên dưới. Khớp nhánh thứ
  // hai của bản gốc.
  if (isLoading) {
    return (
      <div
        className={cn(
          "flex h-full flex-col overflow-hidden bg-background",
          className
        )}
      >
        <div className="flex shrink-0 items-center gap-2 border-b px-4 py-1.5">
          <div className="size-7 shrink-0 animate-pulse rounded bg-muted" />
          <div className="h-4 w-32 animate-pulse rounded bg-muted" />
        </div>
        <div className="flex-1 space-y-3 p-4">
          <div className="h-4 w-full animate-pulse rounded bg-muted" />
          <div className="h-4 w-3/4 animate-pulse rounded bg-muted" />
          <div className="h-4 w-1/2 animate-pulse rounded bg-muted" />
        </div>
      </div>
    )
  }

  return (
    <div
      className={cn(
        "flex h-full min-h-0 flex-col overflow-hidden bg-background",
        backgroundSrc && "relative isolate bg-card",
        className
      )}
    >
      {backgroundSrc && (
        <AppImage
          src={backgroundSrc}
          sizes="400px"
          alt=""
          className="pointer-events-none absolute inset-0 -z-10 size-full object-cover object-bottom opacity-50 dark:opacity-40"
          loading="lazy"
          decoding="async"
        />
      )}
      {/* Header */}
      {title && (
        <div className="flex min-h-9 shrink-0 items-center gap-2 px-3 py-1.5">
          {Icon && (
            <div className="flex size-7 shrink-0 items-center justify-center rounded-md text-primary">
              <AppHugeIcon icon={Icon} className="size-4" aria-hidden />
            </div>
          )}

          <div
            className={cn(
              "flex min-w-0 flex-1 flex-nowrap items-center gap-1.5 overflow-hidden",
              detailPanelHeaderRowHeightClass
            )}
          >
            <AppTitle level={6}>{title}</AppTitle>
            {badge ? (
              <div
                className={cn(
                  "flex shrink-0 flex-nowrap items-center gap-1 overflow-hidden",
                  detailPanelHeaderRowHeightClass
                )}
              >
                {badge}
              </div>
            ) : null}
          </div>

          {actions && (
            <div className="flex shrink-0 items-center gap-2">{actions}</div>
          )}

          {onToggle && (
            <Button
              variant="ghost"
              size="icon"
              onClick={onToggle}
              aria-expanded={!isCollapsed}
              aria-label={
                isCollapsed ? "Mở rộng ngăn chi tiết" : "Thu gọn ngăn chi tiết"
              }
              className="size-7 shrink-0 text-muted-foreground hover:text-foreground"
            >
              {isCollapsed ? (
                <AppHugeIcon
                  icon="ChevronUpIcon"
                  className="size-3.5"
                  aria-hidden
                />
              ) : (
                <AppHugeIcon
                  icon="ChevronDownIcon"
                  className="size-3.5"
                  aria-hidden
                />
              )}
            </Button>
          )}
        </div>
      )}

      {/* Tabs — ẩn khi collapsed. Một tab thì render thẳng nội dung thay vì
          vẽ dải tab (xem điều chỉnh #3 ở docblock). */}
      {!isCollapsed &&
        (tabs.length > 1 ? (
          <DetailPanelTabs
            transparentBackground={!!backgroundSrc}
            tabs={tabs}
            defaultTab={defaultTab}
            activeTab={activeTab}
            renderContent={renderContent}
            onTabChange={onTabChange}
          />
        ) : (
          <div className="flex min-h-0 flex-1 flex-col">
            {renderContent(activeTab ?? defaultTab)}
          </div>
        ))}
    </div>
  )
}

export interface DetailPanelContentProps {
  className?: string
  children: ReactNode
  /** Let a child Scroller own scrolling while this wrapper supplies layout. */
  scrollMode?: "self" | "child"
}

export function DetailPanelContent({
  children,
  className,
  scrollMode = "self",
}: DetailPanelContentProps) {
  return (
    <div
      className={cn(
        "h-full min-h-0 flex-1 bg-muted/10 p-3",
        scrollMode === "child"
          ? "flex flex-col gap-3 overflow-hidden"
          : "overflow-y-auto",
        className
      )}
    >
      {children}
    </div>
  )
}
