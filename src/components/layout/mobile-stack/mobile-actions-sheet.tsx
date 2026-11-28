/**
 * Sheet "Tuỳ chọn" của cấp chi tiết trên mobile — danh sách thao tác của cấp
 * ĐANG MỞ.
 *
 * Vòng đời thao tác (ràng buộc quan trọng nhất của phần này):
 *   1. Người dùng chọn một mục.
 *   2. Sheet đóng — chờ đóng XONG (animation kết thúc, nội dung unmount).
 *   3. Kiểm tra lại: cấp sở hữu còn đúng không, thao tác còn hợp lệ không.
 *   4. Chạy thao tác — MỘT lần.
 *
 * Vì sao phải đóng trước khi chạy: thao tác thường mở một sheet/form khác.
 * Chạy khi sheet hiện tại còn trượt sẽ chồng hai lớp phủ trên màn hẹp.
 *
 * Vì sao kiểm tra lại sau khi đóng: giữa lúc đóng và lúc chạy, người dùng có
 * thể đã đổi route, đổi HTX hoặc đổi thực thể. Thao tác cũ không được chạy
 * trên màn mới — nên `ownerKey` được chụp lại lúc chọn và so lúc thực thi.
 */

import { useCallback, useRef, useState } from "react"

import AppSheet from "@/components/feedback/app-sheet/app-sheet"
import { AppHugeIcon } from "@/components/general"
import { m } from "@/lib/i18n"
import { cn } from "@/lib/utils"

import type { MobileScreenAction } from "./mobile-screen-types"

interface MobileActionsSheetProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  /**
   * Khoá sở hữu của cấp đang mở. Thao tác chỉ chạy khi khoá này vẫn khớp
   * lúc thực thi — đổi cấp trong lúc sheet đang đóng thì huỷ thao tác.
   */
  ownerKey: string
  actions: readonly MobileScreenAction[]
}

export function MobileActionsSheet({
  open,
  onOpenChange,
  ownerKey,
  actions,
}: MobileActionsSheetProps) {
  // Thao tác đang chờ chạy — giữ qua đóng sheet, không nằm trong state của
  // sheet (state sẽ bị reset khi sheet đóng). Kèm khoá sở hữu CỦA LÚC CHỌN
  // để so sánh với cấp hiện tại lúc thực thi.
  const pendingRef = useRef<{
    action: MobileScreenAction
    ownerKey: string
  } | null>(null)
  const [pendingId, setPendingId] = useState<string | null>(null)

  /**
   * Chọn một mục: đóng sheet, nhớ thao tác + khoá sở hữu tại thời điểm chọn,
   * chờ đóng xong rồi mới chạy.
   */
  const handleSelect = useCallback(
    (action: MobileScreenAction) => {
      if (action.disabled) return
      pendingRef.current = { action, ownerKey }
      setPendingId(action.id)
      onOpenChange(false)
    },
    [onOpenChange, ownerKey]
  )

  /**
   * Sheet đã đóng xong. Chạy thao tác đang chờ nếu vẫn còn hợp lệ.
   *
   * `onAfterClose` của `AppSheet` chạy MỘT lần cho mỗi lần đóng thật.
   */
  const handleAfterClose = useCallback(() => {
    const pending = pendingRef.current
    pendingRef.current = null
    setPendingId(null)
    if (!pending) return
    // Cấp đã đổi trong lúc sheet đóng → huỷ, không chạy thao tác cũ trên
    // màn mới.
    if (pending.ownerKey !== ownerKey) return
    void pending.action.run()
  }, [ownerKey])

  // Thao tác phá huỷ (xoá) luôn ở CUỐI — an toàn khi quét ngón tay.
  const ordered = [...actions].sort((a, b) =>
    a.destructive === b.destructive ? 0 : a.destructive ? 1 : -1
  )

  return (
    <AppSheet
      open={open}
      onOpenChange={onOpenChange}
      onAfterClose={handleAfterClose}
      defaultPlacement="bottom"
      showPlacementToggle={false}
      hideFooter
      variant="narrow"
      title={m["common.options"]()}
    >
      <ul className="flex flex-col gap-1 p-1">
        {ordered.map((action) => (
          <li key={action.id}>
            <button
              type="button"
              disabled={action.disabled}
              onClick={() => handleSelect(action)}
              aria-busy={pendingId === action.id}
              className={cn(
                "flex min-h-12 w-full items-center gap-3 rounded-md px-3 text-left",
                "text-sm font-medium transition-colors duration-150",
                "hover:bg-muted active:bg-muted",
                action.destructive
                  ? "text-destructive"
                  : "text-foreground",
                action.disabled && "pointer-events-none opacity-50"
              )}
            >
              {action.icon && (
                <AppHugeIcon
                  icon={action.icon}
                  size={18}
                  className="shrink-0"
                  aria-hidden
                />
              )}
              <span className="min-w-0 flex-1 truncate">{action.label}</span>
            </button>
          </li>
        ))}
      </ul>
    </AppSheet>
  )
}
