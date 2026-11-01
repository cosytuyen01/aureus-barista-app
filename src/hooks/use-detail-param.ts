/**
 * Bản ghi đang mở trên desktop (sheet chi tiết, dòng đang chọn) giữ trên URL
 * bằng CÙNG khoá với cấp đào sâu mobile (`?user=`) — link
 * gửi từ điện thoại mở đúng bản ghi trên máy tính và ngược lại, F5 không mất.
 *
 * - `history: "push"` (mặc định, cho sheet): mở lần đầu push — Back của trình
 *   duyệt đóng sheet; đổi sang dòng khác khi sheet đang mở thì replace (không
 *   chất mục lịch sử); đóng = `router.back()` nếu URL đúng là khung app đã push,
 *   không thì xoá param tại chỗ (mở bằng link, hoặc filter đã đổi sau khi mở).
 * - `history: "replace"` (cho chọn dòng master-detail): mọi thay đổi đều replace.
 *
 * Dấu "đã push" dùng chung sổ khung với `useMobileStack`
 * (`src/lib/url-state/mobile-stack.ts`).
 */

import { useCallback, useEffect, useLayoutEffect, useRef } from "react"
import { useSearchState } from "@/lib/url-state/use-search-state"

import { useRouter } from "@/lib/navigation"
import {
  consumeBack,
  frameAfter,
  frameNow,
  parseAsEntityId,
  recordPush,
  replaceTopFrame,
  type StackKey,
} from "@/lib/url-state/mobile-stack"
import { restoreScroll } from "@/lib/url-state/scroll-memory"

export interface DetailParam {
  id: string | null
  open: (id: string, history?: "push" | "replace") => void
  close: () => void
}

export function useDetailParam(
  key: StackKey,
  { history = "push" }: { history?: "push" | "replace" } = {}
): DetailParam {
  const router = useRouter()
  const [id, setId] = useSearchState(key, parseAsEntityId)

  const open = useCallback(
    (next: string, mode?: "push" | "replace") => {
      if (next === id) return
      const target = frameAfter({ [key]: next })
      const effective =
        mode ?? (history === "push" && id == null ? "push" : "replace")
      if (effective === "push") recordPush(target)
      else replaceTopFrame(frameNow(), target)
      void setId(next, { history: effective })
    },
    [history, id, key, setId]
  )

  // Màn mobile vẽ chi tiết thay danh sách (vd `?user=`) — trả vị trí cuộn
  // khi đóng. Desktop (sheet) bị `scroll-memory.ts` bỏ qua.
  useLayoutEffect(() => {
    restoreScroll(frameAfter({ [key]: id }))
  }, [id, key])

  const close = useCallback(() => {
    if (id == null) return
    if (history === "push" && consumeBack()) {
      router.back()
      return
    }
    void setId(null, { history: "replace" })
  }, [history, id, router, setId])

  return { id, open, close }
}

/**
 * Đồng bộ hai chiều một `DetailParam` với store module mở sheet ở
 * `GlobalOverlays` (sheet đó mở được từ nhiều màn nên không tự đọc URL):
 *
 * - URL đổi (vào bằng link, F5, Back trình duyệt) → store theo URL.
 * - Store đổi (bấm dòng, đóng sheet bằng nút X) → URL theo store.
 *
 * Lần chạy đầu coi như URL vừa đổi — link mở thẳng bản ghi thắng store rỗng.
 * Muốn mở tự động (không do người dùng bấm) thì gọi `param.open(id, "replace")`
 * chứ đừng mở store, kẻo Back chỉ đóng rồi mở lại sheet.
 */
export function useSyncDetailParam(
  param: DetailParam,
  storeId: string | null,
  openStore: (id: string) => void,
  closeStore: () => void,
  enabled = true
) {
  const { id: paramId, open, close } = param
  const prev = useRef<{
    param: string | null | undefined
    store: string | null
  }>({ param: undefined, store: storeId })

  useEffect(() => {
    if (!enabled) return
    const last = prev.current
    const paramChanged = paramId !== last.param
    const storeChanged = storeId !== last.store
    prev.current = { param: paramId, store: storeId }
    if (paramId === storeId) return

    if (paramChanged && !storeChanged) {
      if (paramId) openStore(paramId)
      else closeStore()
      return
    }
    if (storeChanged) {
      if (storeId) open(storeId)
      else close()
    }
  }, [enabled, paramId, storeId, open, close, openStore, closeStore])
}
