/**
 * Thanh ngân sách diện tích (ha): đã dùng bao nhiêu trên tổng, còn/vượt bao
 * nhiều. Dùng chung cho mọi cặp số liệu tổng → chi tiết.
 *
 * Chỉ dùng `<div>`/`<span>`, không `<p>`: thẻ mobile đặt nó trong `<button>`
 * của `AppListItem`.
 */

import type { ReactNode } from "react"

import { Skeleton } from "@/components/ui/skeleton"
import { cn } from "@/lib/utils"
import { m } from "@/lib/i18n/messages";

/** Sai số cộng dồn số thực — 0,07 + 0,005 không được tính là vượt 0,075. */
const AREA_EPSILON = 1e-6

export type AreaBudget = {
  usedHa: number
  totalHa: number
  remainingHa: number
  overHa: number
  /** 0..1, đã kẹp trần để thanh không tràn khung. */
  ratio: number
  isOver: boolean
  /** Tổng diện tích chưa khai (≤ 0) — không so được. */
  isUnknown: boolean
}

export function computeAreaBudget(usedHa: number, totalHa: number): AreaBudget {
  const isUnknown = totalHa <= 0
  const diff = totalHa - usedHa
  const remainingHa = diff > AREA_EPSILON ? diff : 0
  const overHa = !isUnknown && -diff > AREA_EPSILON ? -diff : 0

  return {
    usedHa,
    totalHa,
    remainingHa,
    overHa,
    ratio: isUnknown ? 0 : Math.min(usedHa / totalHa, 1),
    isOver: overHa > 0,
    isUnknown,
  }
}

function formatHaDefault(ha: number): string {
  return ha.toLocaleString("vi-VN", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })
}

export interface AreaBudgetMeterProps {
  usedHa: number
  totalHa: number
  /** Tên đọc cho trình đọc màn hình của thanh `role="meter"`. */
  ariaLabel: string
  /** Nhãn bên trái dòng số, VD "Đã chia lô". Bỏ trống ⇒ chỉ hiện dòng số. */
  label?: ReactNode
  /** Vị trí dòng chữ so với thanh. */
  textPosition?: "top" | "bottom"
  /** `compact`: chữ 11px, bỏ đơn vị ở vế còn/vượt — cho ô bảng, thẻ mobile. */
  size?: "default" | "compact"
  formatArea?: (ha: number) => string
  /** Giữ chỗ (thanh 0%, dòng chữ là skeleton) để không nhảy layout khi số về. */
  loading?: boolean
  className?: string
}

export function AreaBudgetMeter({
  usedHa,
  totalHa,
  ariaLabel,
  label,
  textPosition = "bottom",
  size = "default",
  formatArea = formatHaDefault,
  loading = false,
  className,
}: AreaBudgetMeterProps) {
  const budget = computeAreaBudget(usedHa, totalHa)
  const compact = size === "compact"

  const summaryText = [
    m["common.areaBudget.summary"]({
      used: formatArea(budget.usedHa),
      total: formatArea(budget.totalHa),
    }),
    budget.isOver
      ? (compact ? m["common.areaBudget.overShort"] : m["common.areaBudget.over"])({
          area: formatArea(budget.overHa),
        })
      : (compact ? m["common.areaBudget.remainingShort"] : m["common.areaBudget.remaining"])({
          area: formatArea(budget.remainingHa),
        }),
  ].join(" · ")

  const text = (
    <div
      className={cn(
        "flex min-w-0 items-baseline gap-3",
        label != null && "justify-between",
        compact ? "text-[11px]" : "text-xs"
      )}
    >
      {label != null && (
        <span className="shrink-0 text-muted-foreground">{label}</span>
      )}
      {loading ? (
        <Skeleton className={cn("w-2/3", compact ? "h-3.5" : "h-4")} />
      ) : (
        <span
          title={summaryText}
          className={cn(
            "min-w-0 truncate tabular-nums",
            budget.isOver
              ? "font-medium text-amber-700 dark:text-amber-500"
              : "text-muted-foreground"
          )}
        >
          {summaryText}
        </span>
      )}
    </div>
  )

  const percent = loading ? 0 : budget.ratio * 100

  const bar = (
    <div
      role="meter"
      aria-label={ariaLabel}
      aria-valuenow={Math.round(percent)}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-busy={loading || undefined}
      className="h-1.5 overflow-hidden rounded-sm border bg-muted"
    >
      <div
        className={cn(
          "h-full transition-[width] duration-300 ease-out",
          budget.isOver ? "bg-amber-500" : "bg-primary"
        )}
        style={{ width: `${percent}%` }}
      />
    </div>
  )

  return (
    <div className={cn("flex flex-col", compact ? "gap-1" : "gap-1.5", className)}>
      {textPosition === "top" ? text : bar}
      {textPosition === "top" ? bar : text}
    </div>
  )
}
