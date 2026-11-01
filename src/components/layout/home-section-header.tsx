import type { ReactNode } from 'react'
import { AppLink } from '@/components/navigation/app-link'
import { AppHugeIcon, type IconName } from '@/components/general'
import { cn } from '@/lib/utils'

interface HomeSectionHeaderProps {
  title: string
  /** Icon trước title (Figma trang chủ). */
  icon?: IconName
  /** Dropdown / filter bên phải. */
  control?: ReactNode
  /** Link “Xem tất cả”. */
  viewAllHref?: string
  viewAllLabel?: string
  className?: string
}

/** Tiêu đề section trang chủ: icon + title + control hoặc “Xem tất cả”. */
export function HomeSectionHeader({
  title,
  icon,
  control,
  viewAllHref,
  viewAllLabel = 'Xem tất cả',
  className,
}: HomeSectionHeaderProps) {
  return (
    <div className={cn('flex items-center justify-between gap-3', className)}>
      <h2 className="flex min-w-0 items-center gap-2 text-base font-bold tracking-tight text-foreground sm:text-lg">
        {icon ? (
          <AppHugeIcon icon={icon} className="size-5 shrink-0 text-primary" />
        ) : null}
        <span className="truncate">{title}</span>
      </h2>
      {control ??
        (viewAllHref ? (
          <AppLink
            href={viewAllHref}
            className="inline-flex items-center gap-0.5 text-sm font-medium text-primary"
          >
            {viewAllLabel}
            <AppHugeIcon icon="ArrowRight01Icon" className="size-4" />
          </AppLink>
        ) : null)}
    </div>
  )
}
