import type { ReactNode } from "react"

import { AppHugeIcon } from "@/components/general"
import type { IconName } from "@/components/general/app-huge-icon"
import { HomeSection } from "@/components/layout/home-section"
import { cn } from "@/lib/utils"

import { MobileBackButton } from "./mobile-back-button"
import { GRADIENT_CLASS } from "@/components/general/app-button"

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
  /**
   * Chỉ vẽ phần THÂN (tên thực thể + chip), không vẽ nút lùi.
   *
   * Dùng khi cấp đã đăng ký `MobileScreenDescriptor` — thanh đầu trang chung
   * (`MobileScreenHost`) đã vẽ nút lùi và tiêu đề chức năng. Vẽ thêm ở đây
   * sẽ ra hai nút lùi.
   */
  bodyOnly?: boolean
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
  bodyOnly = false,
}: MobileDetailHeaderProps) {
  return (
    <HomeSection>
      {!bodyOnly && (
        <MobileBackButton
          label={backLabel}
          onClick={onBack}
          className="-mt-0.5"
        />
      )}

      <div className="flex items-center gap-3">
        <span
          className={cn(
            "flex size-11 shrink-0 items-center justify-center rounded-md bg-primary",
            GRADIENT_CLASS
          )}
        >
          <AppHugeIcon icon={icon} strokeWidth={2} size={22} />
        </span>

        <div className="min-w-0 flex-1">
          <h2
            className={cn(
              "truncate text-lg font-semibold tracking-tight",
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
