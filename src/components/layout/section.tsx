/**
 * Section primitives — nhóm nội dung có heading + chia cột.
 *
 * Không phụ thuộc form logic, dùng được cho cả read (detail panel) lẫn write
 * (form / filter / settings). Form nhiều field mà xếp phẳng thì người dùng phải
 * tự gom nhóm bằng mắt; heading + tone màu làm việc đó thay họ.
 *
 *   <SectionStack>
 *     <Section tone="primary" title="Thông tin cá nhân">
 *       <SectionGrid cols={2}>
 *         <div className="col-span-2"><InputApp … /></div>
 *         <InputApp … />
 *       </SectionGrid>
 *     </Section>
 *   </SectionStack>
 *
 * Hai khối cạnh nhau (50/50 mặc định, xếp dọc dưới `md`):
 *
 *   <SectionSplit
 *     main={<Section title="Địa chỉ liên hệ"> … </Section>}
 *     aside={<Section title="Địa chỉ thường trú"> … </Section>}
 *   />
 */

import type { CSSProperties, ReactNode } from "react"
import { cn } from "@/lib/utils"

export type SectionTone =
  | "primary"
  | "info"
  | "violet"
  | "success"
  | "warning"
  | "danger"
  | "neutral"
  | "default"

type ToneStyle = { bar: string; label: string; line: string }

const toneStyles: Record<SectionTone, ToneStyle> = {
  default: {
    bar: "bg-foreground",
    label: "text-foreground",
    line: "bg-foreground/20",
  },
  primary: {
    bar: "bg-primary",
    label: "text-primary",
    line: "bg-primary/20",
  },
  info: {
    bar: "bg-sky-500",
    label: "text-sky-600 dark:text-sky-400",
    line: "bg-sky-500/20",
  },
  violet: {
    bar: "bg-violet-500",
    label: "text-violet-600 dark:text-violet-400",
    line: "bg-violet-500/20",
  },
  success: {
    bar: "bg-emerald-500",
    label: "text-emerald-600 dark:text-emerald-400",
    line: "bg-emerald-500/20",
  },
  warning: {
    bar: "bg-amber-500",
    label: "text-amber-600 dark:text-amber-400",
    line: "bg-amber-500/20",
  },
  danger: {
    bar: "bg-destructive",
    label: "text-destructive",
    line: "bg-destructive/20",
  },
  neutral: {
    bar: "bg-muted-foreground/60",
    label: "text-muted-foreground",
    line: "bg-border",
  },
}

export interface SectionHeadingProps {
  title: string
  tone?: SectionTone
  /** Metadata phụ, canh phải. VD: "7 trường", tên tổ, chip đếm. */
  meta?: ReactNode
  className?: string
}

export function SectionHeading({
  title,
  tone = "primary",
  meta,
  className,
}: SectionHeadingProps) {
  const s = toneStyles[tone]

  return (
    <div className={cn("flex flex-wrap items-center gap-2 pb-2", className)}>
      <span
        aria-hidden
        className={cn("h-3.5 w-1 shrink-0 rounded-r-sm", s.bar)}
      />
      <span
        className={cn(
          "shrink-0 text-xs leading-none font-bold tracking-[0.12em] uppercase",
          s.label
        )}
      >
        {title}
      </span>
      <span aria-hidden className={cn("h-px flex-1", s.line)} />
      {meta ? (
        <span className="shrink-0 truncate text-[10.5px] font-medium text-muted-foreground">
          {meta}
        </span>
      ) : null}
    </div>
  )
}

export interface SectionProps extends Omit<SectionHeadingProps, "title"> {
  /** Bỏ trống khi khung bao ngoài (card, sheet) đã giữ tiêu đề. */
  title?: string
  children: ReactNode
  /** Class áp lên phần body (dưới heading). */
  bodyClassName?: string
}

/** Body không có padding mặc định — bọc `SectionGrid` hoặc tự dựng layout. */
export function Section({
  title,
  tone = "default",
  meta,
  className,
  bodyClassName,
  children,
}: SectionProps) {
  return (
    <section className={cn("min-w-0", className)}>
      {title ? <SectionHeading title={title} tone={tone} meta={meta} /> : null}
      <div className={cn("min-w-0", bodyClassName)}>{children}</div>
    </section>
  )
}

type Density = "compact" | "default" | "spacious"

export interface SectionGridProps {
  children: ReactNode
  /** Số cột ở `md+`. Dưới `md` luôn 1 cột trừ khi `cols=2` (giữ 2 cột). */
  cols?: 1 | 2 | 3 | 4
  gap?: Density
  className?: string
}

const colsClass: Record<1 | 2 | 3 | 4, string> = {
  1: "grid-cols-1",
  2: "grid-cols-1 sm:grid-cols-2",
  3: "grid-cols-2 md:grid-cols-3",
  4: "grid-cols-2 md:grid-cols-4",
}

const gridGapClass: Record<Density, string> = {
  compact: "gap-x-3 gap-y-2",
  default: "gap-x-4 gap-y-3",
  spacious: "gap-x-5 gap-y-4",
}

/** Dùng `col-span-*` trên child khi cần field chiếm trọn hàng. */
export function SectionGrid({
  children,
  cols = 2,
  gap = "default",
  className,
}: SectionGridProps) {
  return (
    <div className={cn("grid", colsClass[cols], gridGapClass[gap], className)}>
      {children}
    </div>
  )
}

export interface SectionStackProps {
  children: ReactNode
  spacing?: Density
  className?: string
}

const stackSpacingClass: Record<Density, string> = {
  compact: "[&>*+*]:mt-4",
  default: "[&>*+*]:mt-5",
  spacious: "[&>*+*]:mt-7",
}

/**
 * Adjacent-sibling selector thay vì `space-y` để mix được mọi loại child
 * (Section, divider tuỳ biến, alert) mà không vỡ nhịp.
 */
export function SectionStack({
  children,
  spacing = "default",
  className,
}: SectionStackProps) {
  return (
    <div className={cn("min-w-0", stackSpacingClass[spacing], className)}>
      {children}
    </div>
  )
}

/**
 * Vạch dọc mờ dần hai đầu, tự giãn theo cột cao nhất bên cạnh. Chỉ hiện ở
 * `md+` — xếp dọc thì vạch dọc vô nghĩa.
 */
export function SectionDivider({ className }: { className?: string }) {
  return (
    <div
      aria-hidden
      className={cn(
        "hidden w-px self-stretch md:block",
        "bg-gradient-to-b from-transparent via-border to-transparent",
        className
      )}
    />
  )
}

export interface SectionSplitProps {
  /** Cột chính (mặc định bên trái). */
  main: ReactNode
  /** Cột phụ (mặc định bên phải). */
  aside: ReactNode
  /**
   * Rộng cố định của `aside` ở `md+` (CSS length bất kỳ) — `main` giãn phần
   * còn lại. Không truyền cùng `mainWidth`.
   */
  asideWidth?: string
  /** Rộng cố định của `main` ở `md+` — `aside` giãn. Không truyền cùng `asideWidth`. */
  mainWidth?: string
  /**
   * Phần ngăn giữa hai cột: `true` (mặc định) = `SectionDivider`, `false` =
   * không có, node bất kỳ = tự dựng (VD mũi tên chỉ hướng main → aside). Node
   * tự dựng tự lo ẩn ở mobile và `aria-hidden` nếu chỉ để trang trí.
   */
  divider?: ReactNode
  /** Khoảng cách ngang giữa các cột. */
  gap?: Density
  /** Đảo vị trí — `aside` sang trái. */
  reverse?: boolean
  className?: string
}

const splitGapClass: Record<Density, string> = {
  compact: "gap-4",
  default: "gap-5",
  spacious: "gap-5 md:gap-6",
}

/**
 * Hai khối cạnh nhau ở `md+`, xếp dọc ở dưới. Không truyền `mainWidth` lẫn
 * `asideWidth` thì chia đều 50/50. `min-w-0` để chữ dài trong cột vẫn cắt đúng.
 */
export function SectionSplit({
  main,
  aside,
  asideWidth,
  mainWidth,
  divider = true,
  gap = "spacious",
  reverse = false,
  className,
}: SectionSplitProps) {
  const mainFixed = mainWidth != null
  const asideFixed = !mainFixed && asideWidth != null

  const mainNode = (
    <div
      key="main"
      style={
        mainFixed
          ? ({ "--section-main-w": mainWidth } as CSSProperties)
          : undefined
      }
      className={cn(
        "min-w-0",
        mainFixed ? "w-full shrink-0 md:w-[var(--section-main-w)]" : "flex-1"
      )}
    >
      {main}
    </div>
  )
  const asideNode = (
    <div
      key="aside"
      style={
        asideFixed
          ? ({ "--section-aside-w": asideWidth } as CSSProperties)
          : undefined
      }
      className={cn(
        "min-w-0",
        asideFixed ? "w-full shrink-0 md:w-[var(--section-aside-w)]" : "flex-1"
      )}
    >
      {aside}
    </div>
  )
  const dividerNode =
    divider === true ? (
      <SectionDivider key="divider" />
    ) : divider === false || divider == null ? null : (
      <div key="divider" className="contents">
        {divider}
      </div>
    )

  return (
    <div
      className={cn(
        "flex flex-col md:flex-row md:items-stretch",
        splitGapClass[gap],
        className
      )}
    >
      {reverse
        ? [asideNode, dividerNode, mainNode]
        : [mainNode, dividerNode, asideNode]}
    </div>
  )
}
