/**
 * Đầu trang của một cấp chi tiết trên mobile — nút lùi + tiêu đề chức năng.
 *
 * Dùng ở MỘT nơi: thanh đầu trang của app (xem `MobileScreenHost`). Các cấp
 * chi tiết KHÔNG tự vẽ thanh này — chúng đăng ký `MobileScreenDescriptor` và
 * để shell vẽ, nên không bao giờ có hai thanh lùi hay hai tiêu đề.
 *
 * Tiêu đề là nhãn CHỨC NĂNG ("Chi tiết tổ sản xuất"), không phải tên thực thể
 * — tên thực thể nằm ở thân trang nên tiêu đề không nhảy khi dữ liệu về sau.
 */

import { AppHugeIcon, ButtonApp } from "@/components/general"
import { cn } from "@/lib/utils"

interface MobileNavigationBarProps {
  /** Nhãn nút lùi — mô tả đích đến, không phải tên thực thể. */
  backLabel: string
  onBack: () => void
  /** Tiêu đề chức năng của cấp hiện tại. */
  title: string
  className?: string
}

export function MobileNavigationBar({
  backLabel,
  onBack,
  title,
  className,
}: MobileNavigationBarProps) {
  return (
    <div
      className={cn(
        "z-1 flex items-center gap-2 border-b bg-background/50 px-2 py-1.5 backdrop-blur-md",
        className
      )}
    >
      <ButtonApp
        type="button"
        variant="outline"
        size="icon-lg"
        onClick={onBack}
        aria-label={backLabel}
      >
        <AppHugeIcon icon="ArrowLeft01Icon" size={20} aria-hidden />
      </ButtonApp>

      <h1 className="min-w-0 flex-1 truncate text-lg font-bold">{title}</h1>
    </div>
  )
}
