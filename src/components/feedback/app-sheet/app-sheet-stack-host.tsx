/**
 * Host của lớp overlay dùng chung cho mọi `AppSheet`.
 *
 * Mount MỘT lần ở `GlobalOverlays`. Đây là nơi duy nhất vẽ overlay cho sheet,
 * nên mở bao nhiêu sheet chồng nhau thì nền vẫn chỉ đậm như một lớp.
 *
 * Click overlay → `closeTop()` đóng đúng MỘT sheet (sheet trên cùng). Muốn đóng
 * hết thì bấm overlay nhiều lần, hoặc bấm nút X của từng sheet — mỗi lần đóng
 * một sheet, đúng như mong đợi.
 *
 * Overlay nằm ngay dưới content trên cùng và phủ mọi sheet còn lại.
 * Entry được giữ đến hết animation đóng nên nền không sáng lên sớm.
 */

import { AppSheetOverlay } from "./app-sheet-overlay"
import { appSheetZIndex, useAppSheetStore } from "./app-sheet-store"

export function AppSheetStackHost() {
  const entryCount = useAppSheetStore((state) => state.entries.length)
  const closeTop = useAppSheetStore((state) => state.closeTop)

  return (
    <AppSheetOverlay
      hasOpenSheets={entryCount > 0}
      zIndex={appSheetZIndex(Math.max(0, entryCount - 1)) - 1}
      onRequestCloseTop={closeTop}
    />
  )
}

export default AppSheetStackHost
