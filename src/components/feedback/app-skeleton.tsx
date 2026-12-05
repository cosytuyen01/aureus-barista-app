import { m } from "@/lib/i18n"
import { Skeleton } from "@/components/ui/skeleton"
import { cn } from "@/lib/utils"
import type { ReactNode } from "react"
import OverlaySpin from "./overlay-spin"

// ─── Primitive skeleton shapes ────────────────────────────────────────────────
// Dùng trực tiếp khi cần custom layout

export const SkeletonLine = ({ className }: { className?: string }) => (
  <Skeleton className={cn("h-4 w-full rounded-md", className)} />
)

export const SkeletonBox = ({ className }: { className?: string }) => (
  <Skeleton className={cn("h-24 w-full rounded-xl", className)} />
)

export const SkeletonButton = ({ className }: { className?: string }) => (
  <Skeleton className={cn("h-8 w-40 rounded-md", className)} />
)

export const SkeletonAvatar = ({
  size = "md",
}: {
  size?: "sm" | "md" | "lg"
}) => {
  const sizes = { sm: "h-8 w-8", md: "h-11 w-11", lg: "h-16 w-16" }
  return <Skeleton className={cn("shrink-0 rounded-full", sizes[size])} />
}

export const SkeletonBadge = ({ className }: { className?: string }) => (
  <Skeleton className={cn("h-5 w-16 rounded-full", className)} />
)

// ─── Composite blocks ─────────────────────────────────────────────────────────

// 1. Card panel — dùng cho AdminBlockCard / PanelSection
export const SkeletonCard = ({
  lines = 3,
  className,
  children,
}: {
  lines?: number
  className?: string
  children?: ReactNode
}) => (
  <div className={cn("overflow-hidden rounded-xl border bg-card", className)}>
    {/* Header */}
    <div className="flex items-center gap-3 border-b bg-muted/40 px-4 py-3">
      <Skeleton className="h-4 w-4 rounded" />
      <Skeleton className="h-4 w-32 rounded-md" />
    </div>
    {/* Body */}
    <div className="space-y-3 p-4">
      {Array.from({ length: lines }).map((_, i) => (
        <Skeleton
          key={i}
          className={cn("h-4 rounded-md", i === lines - 1 ? "w-3/5" : "w-full")}
        />
      ))}
      {children}
    </div>
  </div>
)

// 2. Profile row — avatar + name + subtitle
export const SkeletonProfile = ({ className }: { className?: string }) => (
  <div className={cn("flex items-center gap-3", className)}>
    <SkeletonAvatar size="md" />
    <div className="flex-1 space-y-2">
      <Skeleton className="h-4 w-36 rounded-md" />
      <Skeleton className="h-3 w-24 rounded-md" />
    </div>
  </div>
)

// 3. Stats row — 2–4 metric cards
export const SkeletonStats = ({
  cols = 3,
  className,
}: {
  cols?: 2 | 3 | 4
  className?: string
}) => {
  const grid: Record<number, string> = {
    2: "grid-cols-2",
    3: "grid-cols-1 sm:grid-cols-3",
    4: "grid-cols-2 sm:grid-cols-4",
  }
  return (
    <div className={cn("grid gap-4", grid[cols], className)}>
      {Array.from({ length: cols }).map((_, i) => (
        <div key={i} className="space-y-2 rounded-xl border bg-card p-4">
          <Skeleton className="h-3 w-20 rounded-md" />
          <Skeleton className="h-7 w-28 rounded-md" />
        </div>
      ))}
    </div>
  )
}

// 4. Table rows
export const SkeletonTable = ({
  rows = 5,
  cols = 5,
  className,
}: {
  rows?: number
  cols?: number
  className?: string
}) => (
  <div className={cn("overflow-hidden rounded-xl border bg-card", className)}>
    {/* thead */}
    <div className="flex gap-4 border-b bg-muted/40 px-4 py-3">
      {Array.from({ length: cols }).map((_, i) => (
        <Skeleton key={i} className="h-3 flex-1 rounded-md" />
      ))}
    </div>
    {/* tbody */}
    <div className="divide-y">
      {Array.from({ length: rows }).map((_, i) => (
        <div key={i} className="flex items-center gap-4 px-4 py-3">
          {Array.from({ length: cols }).map((_, j) => (
            <Skeleton
              key={j}
              className={cn(
                "h-4 flex-1 rounded-md",
                j === cols - 1 && "w-16 flex-none"
              )}
            />
          ))}
        </div>
      ))}
    </div>
  </div>
)

export const SkeletonTableHydrated = () => <Skeleton className="h-96 w-full" />

// 5. Form fields
export const SkeletonForm = ({
  fields = 4,
  className,
}: {
  fields?: number
  className?: string
}) => (
  <div className={cn("space-y-4", className)}>
    {Array.from({ length: fields }).map((_, i) => (
      <div key={i} className="space-y-1.5">
        <Skeleton className="h-3 w-24 rounded-md" />
        <Skeleton className="h-9 w-full rounded-lg" />
      </div>
    ))}
    <Skeleton className="mt-2 h-9 w-28 rounded-lg" />
  </div>
)

// ─── Page-level presets ───────────────────────────────────────────────────────

// Preset: Sandbox / Panel page — 2 card + table
export const SkeletonPanelPage = ({ className }: { className?: string }) => (
  <div className={cn("space-y-6", className)}>
    <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
      <SkeletonCard lines={4} />
      <SkeletonCard lines={4} />
    </div>
    <SkeletonTable rows={5} cols={5} />
  </div>
)

// Preset: Dashboard page — stats + 2 card
export const SkeletonDashboardPage = ({
  className,
}: {
  className?: string
}) => (
  <div className={cn("space-y-6", className)}>
    <SkeletonStats cols={3} />
    <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
      <SkeletonCard lines={3} />
      <SkeletonCard lines={3} />
    </div>
  </div>
)

// Preset: Profile page — wide cover + identity, two panels, settings row
export const SkeletonProfilePage = ({ className }: { className?: string }) => (
  <div className={cn("space-y-5", className)}>
    <div className="overflow-hidden rounded-lg border bg-card">
      <Skeleton className="h-28 w-full rounded-none sm:h-32 lg:h-36" />
      <div className="flex flex-col gap-4 px-4 pb-4 sm:flex-row sm:items-end sm:justify-between sm:px-6">
        <div className="flex items-start gap-4">
          <div className="-mt-10 sm:-mt-12">
            <SkeletonAvatar size="lg" />
          </div>
          <div className="space-y-2 pt-3 pb-1 sm:pt-4">
            <Skeleton className="h-5 w-40 rounded-md" />
            <Skeleton className="h-3 w-24 rounded-md" />
            <Skeleton className="h-5 w-28 rounded-full" />
          </div>
        </div>
        <Skeleton className="h-9 w-36 rounded-lg" />
      </div>
    </div>
    <div className="grid grid-cols-1 gap-5 lg:grid-cols-[55fr_45fr]">
      <SkeletonCard lines={4} />
      <SkeletonCard lines={3} />
    </div>
    <SkeletonCard lines={0} className="p-0">
      <div className="grid grid-cols-1 gap-3 p-4 sm:grid-cols-3">
        <SkeletonBox className="h-24" />
        <SkeletonBox className="h-24" />
        <SkeletonBox className="h-24" />
      </div>
    </SkeletonCard>
  </div>
)

// Preset: List / Table-only page
export const SkeletonListPage = ({ className }: { className?: string }) => (
  <div className={cn("space-y-4", className)}>
    {/* Toolbar */}
    <div className="flex items-center justify-between">
      <Skeleton className="h-9 w-56 rounded-lg" />
      <Skeleton className="h-9 w-28 rounded-lg" />
    </div>
    <SkeletonTable rows={8} cols={6} />
  </div>
)

export const SkeletonListItem = ({
  items = 4,
  className,
}: {
  items?: number
  className?: string
}) => (
  <div className={cn("space-y-3", className)}>
    {Array.from({ length: items }).map((_, idx) => (
      <Skeleton key={idx} className="h-18 w-full rounded-md" />
    ))}
  </div>
)

// Preset: Full Layout
export const SkeletonLayout = ({ text }: { text?: string }) => (
  <OverlaySpin showLogo loading text={text ?? m["common.loading"]()} />
)
