'use client'

import type { ReactNode } from 'react'
import { HomeSectionHeader } from '@/components/layout/home-section-header'
import type { IconName } from '@/components/general'
import { cn } from '@/lib/utils'

interface HomeSectionProps {
  title?: string
  /** Icon trước title. */
  icon?: IconName
  /** Control bên phải tiêu đề (filter, nút thêm…). */
  control?: ReactNode
  viewAllHref?: string
  viewAllLabel?: string
  /**
   * Nền thẻ bo tròn dưới `lg` — mặc định bật.
   */
  surface?: boolean
  className?: string
  children: ReactNode
}

/**
 * Một khối nội dung trên trang mobile: tiêu đề + control, đặt trên nền thẻ
 * trắng bo tròn.
 */
export function HomeSection({
  title,
  icon,
  control,
  viewAllHref,
  viewAllLabel,
  surface = true,
  className,
  children,
}: HomeSectionProps) {
  return (
    <section
      className={cn(
        'space-y-3',
        surface && 'max-lg:rounded-3xl max-lg:bg-card max-lg:p-4 max-lg:shadow-list-card',
        className,
      )}
    >
      {(title || control) && (
        <HomeSectionHeader
          title={title ?? ''}
          icon={icon}
          control={control}
          viewAllHref={viewAllHref}
          viewAllLabel={viewAllLabel}
        />
      )}
      {children}
    </section>
  )
}
