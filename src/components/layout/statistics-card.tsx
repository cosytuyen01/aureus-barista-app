import { Area, AreaChart, ResponsiveContainer } from "recharts"
import { memo } from "react"
import { AppHugeIcon, type IconName } from "@/components/general"
import { Skeleton } from "@/components/ui/skeleton"
import { cn } from "@/lib/utils"
import { AppLink } from "@/components/navigation/app-link"

/**
 * Ô chỉ số dashboard.
 *
 * - `default`: thẻ admin (huy hiệu góc) — desktop.
 * - `soft`: thẻ trang chủ mobile (nền xanh nhạt, icon trái).
 *
 * Có `href` thì cả thẻ là link (ô số liệu Dashboard dẫn sang trang danh sách):
 * focus ring, hover và trạng thái nhấn đều hiện ra, không thêm bóng mới.
 */

const TONE_TEXT = {
  neutral: "text-muted-foreground",
  success: "text-primary",
  danger: "text-destructive",
  warning: "text-amber-600 dark:text-amber-500",
  info: "text-sky-600 dark:text-sky-400",
} as const

const TONE_BG = {
  neutral: "bg-muted",
  success: "bg-primary/10",
  danger: "bg-destructive/10",
  warning: "bg-amber-500/10 dark:bg-amber-500/15",
  info: "bg-sky-500/10 dark:bg-sky-500/15",
} as const

/** Nền pastel thẻ soft trang chủ (Figma: xanh / cam / xanh dương / tím). */
const SOFT_CARD_BG = {
  neutral: "bg-muted",
  success: "bg-primary/10 dark:bg-primary/15",
  warning: "bg-orange-50 dark:bg-orange-500/15",
  info: "bg-sky-50 dark:bg-sky-500/15",
  danger: "bg-violet-50 dark:bg-violet-500/15",
} as const

const SOFT_ICON_BG = {
  neutral: "bg-muted text-muted-foreground",
  success: "bg-primary/15 text-primary",
  warning:
    "bg-orange-100 text-orange-600 dark:bg-orange-500/20 dark:text-orange-400",
  info: "bg-sky-100 text-sky-600 dark:bg-sky-500/20 dark:text-sky-400",
  danger:
    "bg-violet-100 text-violet-600 dark:bg-violet-500/20 dark:text-violet-400",
} as const

const SOFT_DELTA_TEXT = {
  up: "text-primary",
  down: "text-destructive",
  flat: "text-muted-foreground",
} as const

export type StatisticsCardTone = keyof typeof TONE_TEXT

export type StatisticsCardDelta = {
  value: number
  direction: "up" | "down" | "flat"
  label?: string
}

const SOFT_DELTA_ARROW: Record<StatisticsCardDelta["direction"], string> = {
  up: "↑",
  down: "↓",
  flat: "→",
}

export type StatisticsCardVariant = "default" | "soft"

export interface StatisticsCardProps {
  title: string
  value: string
  icon?: IconName
  bgClass?: string
  /** Ảnh nền thẻ soft (Figma Tổng quan). */
  backgroundImage?: string
  /** Optional trend chart retained for existing consumers. */
  sparkline?: number[]
  delta?: StatisticsCardDelta
  tone?: StatisticsCardTone
  hint?: string
  loading?: boolean
  className?: string
  variant?: StatisticsCardVariant
  /** Có ⇒ cả thẻ là link tới đường dẫn này. Bỏ qua khi `loading`. */
  href?: string
  /** Nhãn đọc màn hình của link — nên gồm tiêu đề, số liệu và đích đến. */
  linkLabel?: string
}

const DELTA_ICON: Record<StatisticsCardDelta["direction"], IconName> = {
  up: "ArrowUpRight01Icon",
  down: "ArrowDownRight01Icon",
  flat: "ArrowRight01Icon",
}

function SoftDelta({ delta }: { delta: StatisticsCardDelta }) {
  return (
    <span
      className={cn(
        "mt-1 block text-xs font-semibold",
        SOFT_DELTA_TEXT[delta.direction]
      )}
    >
      {SOFT_DELTA_ARROW[delta.direction]} {delta.value}%
    </span>
  )
}

function DeltaBadge({
  delta,
  tone,
}: {
  delta: StatisticsCardDelta
  tone: StatisticsCardTone
}) {
  return (
    <span
      className={cn(
        "flex items-center gap-0.5 text-xs font-medium",
        TONE_TEXT[tone]
      )}
    >
      <AppHugeIcon icon={DELTA_ICON[delta.direction]} size={13} />
      {delta.value}%
      {delta.label && (
        <span className="ml-1 font-normal text-muted-foreground">
          {delta.label}
        </span>
      )}
    </span>
  )
}

function Sparkline({
  data,
  tone,
}: {
  data: number[]
  tone: StatisticsCardTone
}) {
  const points = data.map((value, index) => ({ index, value }))

  return (
    <div className={cn("h-12 w-full", TONE_TEXT[tone])}>
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart
          data={points}
          margin={{ top: 2, right: 0, bottom: 0, left: 0 }}
        >
          <Area
            type="monotone"
            dataKey="value"
            stroke="currentColor"
            strokeWidth={1.5}
            fill="currentColor"
            fillOpacity={0.12}
            isAnimationActive={false}
            dot={false}
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  )
}

function IconBadge({
  icon,
  tone,
  bgClass,
}: {
  icon: IconName
  tone: StatisticsCardTone
  bgClass?: string
}) {
  return (
    <div
      className={cn(
        "absolute -right-7 -bottom-7 flex size-24 items-center justify-center rounded-full transition-transform duration-200 group-hover:scale-110",
        bgClass ?? TONE_BG[tone]
      )}
    >
      <AppHugeIcon
        icon={icon}
        className={cn(
          "relative z-10 mr-5 mb-5 size-6 opacity-50",
          TONE_TEXT[tone]
        )}
      />
    </div>
  )
}

/** Thẻ-link: vòng focus cùng kiểu `AppTitleLink`, cách mép thẻ 2px để không lẫn vào viền thẻ. */
const LINK_CLASS =
  "group/stat block outline-none focus-visible:ring-2 focus-visible:ring-primary/40 focus-visible:ring-offset-2 focus-visible:ring-offset-background"

/** Thẻ admin bấm được: viền đậm lên khi hover, lún nhẹ khi nhấn — không thêm bóng. */
const DEFAULT_INTERACTIVE_CLASS =
  "h-full transition-all duration-200 ease-out group-hover/stat:ring-primary/35 group-hover/stat:shadow-lg group-hover/stat:-translate-y-0.5 group-active/stat:scale-[0.985] motion-reduce:transform-none"

/** Thẻ soft (cảm ứng): tối nhẹ khi hover, lún rõ hơn khi nhấn vì điện thoại không có hover. */
const SOFT_INTERACTIVE_CLASS =
  "h-full pr-8 transition-all duration-200 ease-out group-hover/stat:brightness-[0.97] group-active/stat:scale-[0.97] motion-reduce:transform-none"

const StatisticsCard = ({
  title,
  value,
  icon,
  bgClass,
  backgroundImage,
  delta,
  sparkline,
  tone = "neutral",
  hint,
  loading = false,
  className,
  variant = "default",
  href,
  linkLabel,
}: StatisticsCardProps) => {
  // Thẻ đang tải không dẫn đi đâu; `linkHref` để TS thu hẹp kiểu ở nhánh link.
  const linkHref = loading ? undefined : href
  const interactive = linkHref != null

  const card =
    variant === "soft" ? (
      <article
        className={cn(
          "relative flex items-start gap-3 overflow-hidden rounded-2xl px-3.5 py-3.5",
          !backgroundImage && SOFT_CARD_BG[tone],
          interactive && SOFT_INTERACTIVE_CLASS,
          className
        )}
        style={
          backgroundImage
            ? {
                backgroundImage: `url(${backgroundImage})`,
                backgroundSize: "cover",
                backgroundPosition: "center",
                backgroundRepeat: "no-repeat",
              }
            : undefined
        }
      >
        {icon && !loading ? (
          <span
            className={cn(
              "relative z-10 mt-0.5 flex size-10 shrink-0 items-center justify-center rounded-full",
              bgClass ?? SOFT_ICON_BG[tone]
            )}
          >
            <AppHugeIcon icon={icon} className="size-5" />
          </span>
        ) : null}

        <div className="relative z-10 min-w-0 flex-1">
          {loading ? (
            <>
              <Skeleton className="mb-1.5 h-6 w-20" />
              <Skeleton className="h-3.5 w-16" />
            </>
          ) : (
            <>
              <p className="text-lg leading-tight font-bold tracking-tight text-brand-secondary tabular-nums sm:text-xl dark:text-foreground">
                {value}
              </p>
              <p className="mt-0.5 text-xs text-muted-foreground">{title}</p>
              {delta ? <SoftDelta delta={delta} /> : null}
            </>
          )}
        </div>

        {interactive && (
          <AppHugeIcon
            icon="ArrowRight01Icon"
            size={16}
            aria-hidden
            className="absolute top-3.5 right-3 z-10 text-muted-foreground transition-transform duration-300 ease-in-out group-hover/stat:translate-x-0.5"
          />
        )}
      </article>
    ) : (
      <article
        className={cn(
          "group relative flex flex-col gap-3 overflow-hidden rounded-lg bg-card p-4 shadow-lg ring-1 ring-foreground/10",
          interactive && DEFAULT_INTERACTIVE_CLASS,
          className
        )}
      >
        {icon && !loading && (
          <IconBadge icon={icon} tone={tone} bgClass={bgClass} />
        )}

        <h3
          className={cn(
            "relative z-10 text-xs font-medium md:text-sm",
            interactive && "flex items-center gap-1"
          )}
        >
          {title}
        </h3>

        {loading ? (
          <>
            <Skeleton className="h-7 w-24" />
            {sparkline && <Skeleton className="h-12 w-full" />}
            {hint && <Skeleton className="h-3 w-32" />}
          </>
        ) : (
          <>
            <div className="relative z-10 flex flex-wrap items-baseline gap-x-2 gap-y-1">
              <p className="text-3xl leading-7 font-bold tracking-tight whitespace-nowrap tabular-nums">
                {value}
              </p>
              {delta && <DeltaBadge delta={delta} tone={tone} />}
            </div>

            {sparkline && sparkline.length > 1 && (
              <div className="-mx-4 -mb-4">
                <Sparkline data={sparkline} tone={tone} />
              </div>
            )}
            {hint && (
              <p className="text-xs leading-4 text-muted-foreground">{hint}</p>
            )}
          </>
        )}
      </article>
    )

  if (linkHref == null) return card

  return (
    <AppLink
      href={linkHref}
      aria-label={linkLabel}
      className={cn(
        LINK_CLASS,
        variant === "soft" ? "rounded-2xl" : "rounded-lg"
      )}
    >
      {card}
    </AppLink>
  )
}

export default memo(StatisticsCard)
