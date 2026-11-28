import type { ComponentProps, ReactNode } from "react"
import { HomeSection } from "./home-section"
import { cn } from "@/lib/utils"

export type AppContentSectionProps = Omit<
  ComponentProps<typeof HomeSection>,
  "surface"
> & {
  /** Các nút thao tác bên phải tiêu đề. */
  actions?: ReactNode
}

/**
 * Section sát mép trong AppContentShell / MobilePageShell.
 * Bù padding ngang của shell, giữ nội dung thẳng hàng với các section khác.
 */
export function AppContentSection({
  className,
  actions,
  control,
  ...props
}: AppContentSectionProps) {
  return (
    <HomeSection
      {...props}
      control={
        actions != null ? (
          <div className="flex shrink-0 items-center gap-2">
            {control}
            {actions}
          </div>
        ) : (
          control
        )
      }
      surface={false}
      className={cn(
        "-mx-2 flex-1 shrink-0 rounded-t-xl bg-background px-3 py-4 shadow-sm ring-1 ring-border/70 max-lg:-mx-3 max-lg:px-4",
        className
      )}
    />
  )
}
