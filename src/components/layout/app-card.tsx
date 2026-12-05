import type { ReactNode } from "react"
import { cn } from "@/lib/utils"
import { Scroller } from "@/components/ui/scroller"
import { AppHugeIcon, type IconName } from "@/components/general"
import AppTitle from "../general/app-title"

interface AppCardBaseProps {
  /** Icon trước title, trong ô nền nhạt. Không tự tạo header nếu thiếu title/action. */
  icon?: IconName
  iconTone?: "primary" | "warning"
  action?: ReactNode
  /**
   * `fixed` (mặc định): thân cao cố định 320px, tự cuộn — hành vi cũ.
   * `auto`: thân cao theo nội dung, trang cha chịu trách nhiệm cuộn.
   * `fill`: thẻ lấp đầy chiều cao khung cha (khung cha phải cấp chiều cao cố
   * định, không tự đo bằng JS); header đứng yên, thân `flex-1` tự cuộn.
   */
  heightMode?: "fixed" | "auto" | "fill"
  bodyClassName?: string
  className?: string
  children: ReactNode
}

/**
 * Header có mô tả: `AppCard` tự dựng tiêu đề + mô tả xếp dọc nên `title` phải
 * là **text** — truyền markup sẽ lồng thẻ block bên trong `<h5>`.
 */
interface AppCardWithDescriptionProps extends AppCardBaseProps {
  title: string
  description: ReactNode
}

/** Header chỉ có tiêu đề — `title` tự do (chữ hoặc markup). */
interface AppCardWithoutDescriptionProps extends AppCardBaseProps {
  title?: ReactNode
  description?: never
}

type AppCardProps = AppCardWithDescriptionProps | AppCardWithoutDescriptionProps

const iconToneClasses = {
  primary: "bg-primary/10 text-primary",
  warning:
    "bg-amber-100 text-amber-600 dark:bg-amber-500/15 dark:text-amber-400",
} as const

/** Thẻ nội dung dùng chung: không viền, shadow-lg nổi khối theo quy ước admin. */
export function AppCard({
  title,
  description,
  icon,
  iconTone = "primary",
  action,
  heightMode = "fixed",
  bodyClassName,
  className,
  children,
}: AppCardProps) {
  const hasHeader = Boolean(title || action)

  return (
    <section
      className={cn(
        "overflow-hidden rounded-xl bg-card text-card-foreground shadow-lg",
        heightMode === "fill" && "flex h-full flex-col",
        className
      )}
    >
      {hasHeader && (
        <header
          className={cn(
            "flex flex-wrap items-center justify-between gap-3 gap-y-1 p-4",
            heightMode === "fill" && "shrink-0"
          )}
        >
          <div className="flex min-w-0 items-center gap-3">
            {icon && (
              <span
                aria-hidden="true"
                className={cn(
                  "flex size-9 shrink-0 items-center justify-center rounded-full",
                  iconToneClasses[iconTone]
                )}
              >
                <AppHugeIcon icon={icon} size={20} />
              </span>
            )}
            <div className="flex min-w-0 flex-col gap-0.5">
              <AppTitle level={5}>{title}</AppTitle>
              {description && (
                <p className="text-sm leading-5 font-normal text-muted-foreground">
                  {description}
                </p>
              )}
            </div>
          </div>
          {action && (
            <div className="flex shrink-0 items-center gap-2">{action}</div>
          )}
        </header>
      )}
      {heightMode === "auto" ? (
        <div className={cn("min-w-0 p-4 pt-0", bodyClassName)}>{children}</div>
      ) : (
        <Scroller
          className={cn(
            "p-4 pt-0",
            heightMode === "fixed" ? "max-h-80 min-h-80" : "min-h-0 flex-1",
            bodyClassName
          )}
        >
          {children}
        </Scroller>
      )}
    </section>
  )
}
