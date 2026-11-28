/**
 * Lớp overlay dùng chung cho mọi `AppSheet` đang mở.
 *
 * Vì sao cần: Radix `Dialog` render overlay riêng cho từng instance, nên mở 3
 * sheet chồng nhau sẽ có 3 lớp `bg-black/80` chồng lên → nền đậm dần. Ở đây
 * chỉ có MỘT lớp overlay cho toàn hệ thống sheet; click vào nó đóng dần từng
 * sheet từ trên xuống.
 *
 * Host đặt z-index ngay dưới sheet trên cùng: một lớp duy nhất làm tối
 * trang nền và toàn bộ sheet bên dưới, bất kể kích thước hay hướng mở.
 *
 * `Escape` không xử lý ở đây: Radix `Dialog` của sheet trên cùng đã tự bắt
 * Escape và gọi `onOpenChange(false)` — xử lý thêm ở đây sẽ đóng 2 sheet
 * cùng lúc.
 */

import { useCallback, useEffect, useRef } from "react"

import { cn } from "@/lib/utils"

export interface AppSheetOverlayProps {
  /** Còn sheet nào đang mở không — quyết định có vẽ overlay không. */
  hasOpenSheets: boolean
  /**
   * Đóng sheet trên cùng. Gọi mỗi lần click overlay — mỗi lần đóng đúng một
   * sheet, không đóng tất cả cùng lúc.
   */
  onRequestCloseTop: () => void
  /** Bậc ngay dưới sheet trên cùng, do stack host tính. */
  zIndex?: number
  className?: string
}

export function AppSheetOverlay({
  hasOpenSheets,
  onRequestCloseTop,
  className,
  zIndex,
}: AppSheetOverlayProps) {
  // Ref để handler không phải đổi identity mỗi render (listener gắn 1 lần).
  const closeRef = useRef(onRequestCloseTop)

  useEffect(() => {
    closeRef.current = onRequestCloseTop
  }, [onRequestCloseTop])

  const handleClick = useCallback(() => {
    closeRef.current()
  }, [])

  if (!hasOpenSheets) return null

  return (
    <div
      aria-hidden="true"
      data-slot="app-sheet-overlay"
      onClick={handleClick}
      style={zIndex != null ? { zIndex } : undefined}
      className={cn(
        // `pointer-events-auto` BẮT BUỘC: Radix `Dialog` (modal) đặt
        // `pointer-events: none` lên `document.body` rồi bật lại riêng cho
        // `Content` của nó. Lớp overlay nằm ngoài `Content` nên thừa hưởng
        // `none` → không bấm được, click đóng sheet không hoạt động.
        "pointer-events-auto fixed inset-0 z-50 bg-black/80 supports-backdrop-filter:backdrop-blur-xs",
        className
      )}
    />
  )
}

export default AppSheetOverlay
