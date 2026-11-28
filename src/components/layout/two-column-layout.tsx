import type { CSSProperties, ReactNode } from "react"
import { cn } from "@/lib/utils"

const mainGapClasses = {
  none: "gap-0",
  sm: "gap-2",
  md: "gap-3",
  lg: "gap-4",
} as const

export type TwoColumnLayoutProps = {
  main: ReactNode
  detail?: ReactNode
  /** CSS grid track width, e.g. "20rem", "40%" or "2fr". When set alone, detail fills the rest. */
  mainVariant?: "panel" | "plain"
  detailVariant?: "panel" | "plain"
  mainLayout?: "block" | "column"
  /** Spacing between main sections when mainLayout is column. */
  mainGap?: keyof typeof mainGapClasses
  detailLayout?: "block" | "column"
  mainWidth?: string
  /** CSS grid track width. Main fills the rest when only this width is supplied. */
  detailWidth?: string
  /** Requires an @container parent. Stack below 998px of available content width. */
  responsive?: boolean
  /** Bound the main scroll region for infinite lists when panels stack. */
  scrollMainWhenStacked?: boolean
  className?: string
}

/** Desktop split view with independently configurable CSS grid tracks. */
export function TwoColumnLayout({
  main,
  detail,
  mainVariant = "panel",
  detailVariant = "panel",
  mainLayout = "block",
  mainGap = "none",
  detailLayout = "block",
  mainWidth,
  detailWidth,
  responsive = false,
  scrollMainWhenStacked = false,
  className,
}: TwoColumnLayoutProps) {
  const hasDetail = detail != null && detail !== false
  const widths = {
    "--two-column-main-width": mainWidth ?? "minmax(0, 1fr)",
    "--two-column-detail-width":
      detailWidth ??
      (mainWidth == null ? "clamp(18rem, 24%, 25rem)" : "minmax(0, 1fr)"),
  } as CSSProperties
  const panel =
    "h-full min-h-0 min-w-0 overflow-hidden rounded-xl border bg-card"
  return (
    <div
      style={widths}
      className={cn(
        "grid h-full min-h-0 gap-3",
        hasDetail
          ? "grid-cols-[var(--two-column-main-width)_var(--two-column-detail-width)]"
          : "grid-cols-1",
        responsive &&
          "@max-[998px]:h-auto @max-[998px]:grid-cols-1 @max-[998px]:[&>aside]:h-[75dvh] [&>aside:empty]:hidden",
        responsive && scrollMainWhenStacked && "@max-[998px]:[&>div]:h-[75dvh]",
        className
      )}
    >
      <div
        className={cn(
          mainVariant === "plain"
            ? "h-full min-h-0 min-w-0 overflow-hidden bg-transparent p-0"
            : panel,
          mainLayout === "column" && ["flex flex-col", mainGapClasses[mainGap]]
        )}
      >
        {main}
      </div>
      {hasDetail && (
        <aside
          className={cn(
            detailVariant === "plain"
              ? "h-full min-h-0 min-w-0 overflow-hidden bg-transparent p-0"
              : panel,
            detailLayout === "column" && "flex flex-col"
          )}
        >
          {detail}
        </aside>
      )}
    </div>
  )
}
