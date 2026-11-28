/**
 * Nơi vẽ phần trình bày dùng chung của các cấp chi tiết trên mobile:
 * thanh đầu trang (Back + tiêu đề), nút Tuỳ chọn và sheet thao tác.
 *
 * Mount MỘT lần trong `ProtectedShell`, NGANG HÀNG với vùng nội dung — không
 * nằm trong vùng cuộn của trang, nên thanh đầu luôn ghim và sheet thao tác
 * không bị cuộn theo.
 *
 * Cấp đang mở tự đăng ký `MobileScreenDescriptor`; host chỉ đọc. Ở gốc danh
 * sách (không có descriptor) host không vẽ gì cả — danh sách giữ nguyên
 * header cũ.
 */

import { useEffect, useRef, useState } from "react"

import { useBreakpoint } from "@/hooks/use-breakpoint"

import { MobileActionsSheet } from "./mobile-actions-sheet"
import { MobileNavigationBar } from "./mobile-navigation-bar"
import { MobileOptionsButton } from "./mobile-options-button"
import { useMobileScreen } from "./mobile-screen-provider"

export function MobileScreenHost() {
  const { isMobile } = useBreakpoint()
  const descriptor = useMobileScreen()
  const [sheetOpen, setSheetOpen] = useState(false)

  const ownerKey = descriptor?.ownerKey ?? null

  /**
   * Đổi cấp (Back trình duyệt, đổi thực thể) thì đóng sheet Tuỳ chọn.
   *
   * Sheet mang thao tác của cấp CŨ — để mở sẽ chạy thao tác không còn đúng
   * với màn đang xem. Đóng ngay khi chủ sở hữu đổi.
   */
  const lastOwnerRef = useRef<string | null>(null)
  useEffect(() => {
    if (lastOwnerRef.current === ownerKey) return
    lastOwnerRef.current = ownerKey
    setSheetOpen(false)
  }, [ownerKey])

  // Chỉ hiện khi đang ở chế độ mobile VÀ có cấp đang mở đăng ký.
  if (!isMobile || !descriptor) return null

  // Cấp đang mở đã lọc sẵn theo quyền — ở đây chỉ loại thao tác bị vô hiệu
  // để nút Tuỳ chọn không mở ra sheet trống.
  const actions = descriptor.actions.filter((action) => !action.disabled)

  return (
    <>
      <MobileNavigationBar
        backLabel={descriptor.backLabel ?? descriptor.title}
        onBack={descriptor.onBack}
        title={descriptor.title}
      />

      {actions.length > 0 && (
        <MobileOptionsButton onClick={() => setSheetOpen(true)} />
      )}

      <MobileActionsSheet
        open={sheetOpen}
        onOpenChange={setSheetOpen}
        ownerKey={descriptor.ownerKey}
        actions={actions}
      />
    </>
  )
}
