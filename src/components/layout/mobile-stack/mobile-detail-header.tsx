"use client"

import type { ReactNode } from "react"

import { AppHugeIcon } from "@/components/general"
import type { IconName } from "@/components/general/app-huge-icon"
import { HomeSection } from "@/components/layout/home-section"
import { cn } from "@/lib/utils"

import { MobileBackButton } from "./mobile-back-button"

interface MobileDetailHeaderProps {
  backLabel: string
  onBack: () => void
  icon: IconName
  title: ReactNode
  titleClassName?: string
  /** Hàng chip dưới tên. */
  badges?: ReactNode
  /** Góc phải đầu trang — `ActionsButton` hoặc nút `⋯` riêng của module. */
  trailing?: ReactNode
  /** Phần dưới đầu trang trong cùng khối (thanh diện tích, nút chuyển trạng thái…). */
  children?: ReactNode
}

/** Khối đầu của một cấp chi tiết mobile: nút lùi, icon, tên, chip, thao tác. */
export function MobileDetailHeader({
  backLabel,
  onBack,
  icon,
  title,
  titleClassName,
  badges,
  trailing,
  children,
}: MobileDetailHeaderProps) {
  return (
    <HomeSection>
      <MobileBackButton
        label={backLabel}
        onClick={onBack}
        className="-mt-0.5"
      />

      <div className="flex items-start gap-3">
        <span className="flex size-11 shrink-0 items-center justify-center rounded-md border border-primary/25 bg-primary/8 text-primary">
          <AppHugeIcon icon={icon} size={20} />
        </span>

        <div className="min-w-0 flex-1">
          <h2
            className={cn(
              "truncate text-lg leading-tight font-semibold tracking-tight",
              titleClassName
            )}
          >
            {title}
          </h2>
          {badges && (
            <div className="mt-1.5 flex flex-wrap gap-1.5">{badges}</div>
          )}
        </div>

        {trailing}
      </div>

      {children}
    </HomeSection>
  )
}
