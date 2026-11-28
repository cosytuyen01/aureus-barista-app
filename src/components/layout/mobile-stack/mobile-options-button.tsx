/**
 * Nút "Tuỳ chọn" cố định trên màn chi tiết mobile.
 *
 * Nút nằm TRÊN thanh điều hướng dưới, không phủ lên nó. Khoảng cách được
 * tính từ chiều cao thật của `MobileBottomNav` (đo bằng `ResizeObserver`) —
 * không hard-code pixel cứng, vì thanh nav đổi chiều cao theo thiết bị có
 * thanh gạt (safe-area) và theo nội dung.
 *
 * Biến CSS `--mobile-bottom-nav-height` được đặt bởi `MobileBottomNav`; nút
 * đọc nó để tự đặt `bottom`. Không có biến nào thì rơi về mặc định hợp lý.
 */

import { AppHugeIcon, ButtonApp } from "@/components/general"
import { m } from "@/lib/i18n"
import { cn } from "@/lib/utils"

interface MobileOptionsButtonProps {
  onClick: () => void
  className?: string
}

export function MobileOptionsButton({
  onClick,
  className,
}: MobileOptionsButtonProps) {
  return (
    <ButtonApp
      type="button"
      isGradient
      onClick={onClick}
      aria-label={m["common.options"]()}
      aria-haspopup="dialog"
      className={cn(
        // `bottom` đọc biến do `MobileBottomNav` đặt; fallback khi biến chưa
        // có (vd render lần đầu, trước khi đo xong).
        "fixed right-4 z-40 flex min-h-12 items-center gap-1.5 rounded-full",
        "border px-4 text-sm font-medium shadow-lg",
        "backdrop-blur-md transition-transform duration-150 hover:bg-muted active:scale-95",
        "bottom-[calc(var(--mobile-bottom-nav-height,0px)+12px)]",
        className
      )}
    >
      <AppHugeIcon icon="MoreHorizontalIcon" size={18} aria-hidden />
      {m["common.options"]()}
    </ButtonApp>
  )
}
