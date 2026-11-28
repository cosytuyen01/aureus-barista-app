import type { ReactNode } from "react"
import { Skeleton } from "@/components/ui/skeleton"
import { m } from "@/lib/i18n"
import { cn } from "@/lib/utils"

/** Presentational only: safe as a Suspense fallback without providers or queries. */
export function ScreenSkeleton({ children }: { children: ReactNode }) {
  return (
    <div
      role="status"
      aria-busy="true"
      aria-label={m["common.tableModeToggle.loading"]()}
      className="h-full min-h-0 overflow-y-auto p-3 [&_[data-slot=skeleton]]:motion-reduce:animate-none"
    >
      <div aria-hidden="true" className="flex min-h-full flex-col gap-3">
        {children}
      </div>
    </div>
  )
}

export function PanelSkeleton({
  children,
  className,
}: {
  children: ReactNode
  className?: string
}) {
  return (
    <div
      className={cn(
        "min-w-0 overflow-hidden rounded-xl border bg-card",
        className
      )}
    >
      {children}
    </div>
  )
}

export function ToolbarSkeleton({ search = false }: { search?: boolean }) {
  return (
    <div className="flex flex-wrap items-center gap-3 p-3">
      <Skeleton
        className={
          search
            ? "h-9 w-48 max-w-full flex-1 sm:max-w-72"
            : "h-6 w-40 max-w-full"
        }
      />
      <div className="ml-auto flex shrink-0 gap-2">
        <Skeleton className="size-9" />
        <Skeleton className="h-9 w-20" />
        <Skeleton className="h-9 w-20" />
      </div>
    </div>
  )
}

export function TabsSkeleton() {
  return (
    <div className="flex gap-3 border-y p-3">
      {Array.from({ length: 3 }, (_, index) => (
        <Skeleton key={index} className="h-6 min-w-0 flex-1" />
      ))}
    </div>
  )
}

export function InfoRowsSkeleton({ rows }: { rows: number }) {
  return (
    <div className="divide-y rounded-xl bg-card px-4">
      {Array.from({ length: rows }, (_, index) => (
        <div key={index} className="flex items-center gap-4 py-3">
          <Skeleton className="size-4 shrink-0" />
          <Skeleton className="h-4 w-1/3" />
          <Skeleton
            className={cn("ml-auto h-4", index % 3 === 0 ? "w-1/3" : "w-2/5")}
          />
        </div>
      ))}
    </div>
  )
}

export function EntityHeaderSkeleton() {
  return (
    <div className="flex items-center gap-4 rounded-xl border bg-muted/20 p-3">
      <Skeleton className="size-20 shrink-0 rounded-full" />
      <div className="min-w-0 flex-1 space-y-3">
        <Skeleton className="h-5 w-3/4" />
        <Skeleton className="h-5 w-20 rounded-full" />
      </div>
    </div>
  )
}

export function SummaryCardSkeleton({ farm = false }: { farm?: boolean }) {
  return (
    <PanelSkeleton className="space-y-4 p-3">
      {farm && <Skeleton className="h-5 w-3/4" />}
      <div className="flex items-center gap-4">
        <Skeleton
          className={cn(
            "size-16 shrink-0",
            farm ? "rounded-xl" : "rounded-full"
          )}
        />
        <div className="min-w-0 flex-1 space-y-3">
          <Skeleton className="h-5 w-4/5" />
          <Skeleton className="h-4 w-3/5" />
          {farm && <Skeleton className="h-4 w-1/2" />}
        </div>
      </div>
      <div
        className={cn(
          "grid gap-4 rounded-xl bg-muted/20 p-3",
          !farm && "grid-cols-2"
        )}
      >
        {Array.from({ length: farm ? 1 : 2 }, (_, index) => (
          <div key={index} className="space-y-2">
            <Skeleton className="h-6 w-12" />
            <Skeleton className="h-4 w-20" />
          </div>
        ))}
      </div>
    </PanelSkeleton>
  )
}
