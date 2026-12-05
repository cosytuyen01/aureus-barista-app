import {
  EmptyStateIllustration,
  type EmptyStateVariant,
} from "@/components/illustrations/empty-state-illustration"
import type { IllustrationSizeTier } from "@/config/illustration-layout"
import { m } from "@/lib/i18n"
import { cn } from "@/lib/utils"
import { ReactNode } from "react"

export type { EmptyStateVariant }

type EmptyStateProps = {
  title?: string
  description?: ReactNode
  /** Auto illustration preset — ignored when `icon` is provided */
  variant?: EmptyStateVariant
  /** Responsive tier (default: inline) */
  illustrationSizeTier?: IllustrationSizeTier
  /** Fixed px override — dev/showcase only */
  illustrationSize?: number
  icon?: React.ReactNode
  action?: React.ReactNode
  /** `dashed`: khung viền đứt trên nền thẻ — rỗng nằm trong một danh sách (mobile, khối con). */
  surface?: "plain" | "dashed"
  className?: string
}

export function EmptyState({
  title = m["common.noData"](),
  description,
  variant,
  illustrationSizeTier = "inline",
  illustrationSize,
  icon,
  action,
  surface = "plain",
  className,
}: EmptyStateProps) {
  const isGrid = illustrationSizeTier === "grid"
  const visual =
    icon ??
    (variant ? (
      <EmptyStateIllustration
        variant={variant}
        label={title}
        size={illustrationSize}
        sizeTier={illustrationSizeTier}
      />
    ) : null)

  return (
    <div
      className={cn(
        "flex flex-col items-center justify-center rounded-lg bg-background text-center shadow-lg",
        surface === "dashed" && "rounded-lg border border-dashed bg-card px-4",
        isGrid
          ? "box-border w-full max-w-full min-w-0 gap-2 px-3 py-6"
          : "py-8",
        className
      )}
    >
      {visual ? (
        <div className="text-muted-foreground [&_.story-illustration]:text-inherit">
          {visual}
        </div>
      ) : null}
      <div className={cn(isGrid && "w-full max-w-full min-w-0 space-y-1")}>
        <h3
          className={cn(
            "text-foreground",
            isGrid
              ? "text-xs leading-4 font-semibold text-pretty"
              : "text-lg font-semibold"
          )}
        >
          {title}
        </h3>
        {description ? (
          <p
            className={cn(
              "text-muted-foreground",
              isGrid
                ? "mx-auto max-w-md text-xs leading-4 text-pretty"
                : "mt-2 max-w-sm text-sm"
            )}
          >
            {description}
          </p>
        ) : null}
      </div>
      {action ? <div className={isGrid ? "mt-1" : "mt-6"}>{action}</div> : null}
    </div>
  )
}
