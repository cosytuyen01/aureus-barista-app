import { BREAKPOINTS } from "@/hooks/use-breakpoint"

/**
 * Vị trí cuộn theo khung URL cho điều hướng đào sâu trên mobile. Mỗi cấp vẽ
 * THAY cấp trước trong cùng vùng cuộn, nên không nhớ thì Back về danh sách là
 * về đầu danh sách (và cấp mới mở ra giữa trang, ở chỗ cấp trước đang cuộn).
 *
 * - Trước khi push sang cấp khác (`recordPush` gọi): lưu `scrollTop` của mọi
 *   vùng gắn `data-scroll-memory` cho khung đang rời; khung đích mở ở đầu trang.
 * - Khi URL trở về một khung đã lưu (Back phần cứng, nút "‹"): trả lại vị trí,
 *   dùng một lần. `useMobileStack` / `useDetailParam` gọi `restoreScroll` sau
 *   khi cấp mới vẽ xong.
 *
 * Chỉ chạy khi màn đang vẽ bản mobile (`useBreakpoint().isMobile`, < `md`):
 * desktop mở chi tiết bằng sheet đè lên trang, trang bên dưới phải đứng yên.
 * Sổ ở cấp module như sổ khung (`mobile-stack.ts`) — F5 xoá, cấp trên khi đó
 * mở ở đầu trang.
 */

export const SCROLL_MEMORY_ATTR = "data-scroll-memory"

const MAX_ENTRIES = 50
const saved = new Map<string, Record<string, number>>()
const fresh = new Set<string>()

function isMobileViewport() {
  return window.innerWidth < BREAKPOINTS.md
}

function scrollers(): HTMLElement[] {
  return Array.from(
    document.querySelectorAll<HTMLElement>(`[${SCROLL_MEMORY_ATTR}]`)
  )
}

/** Gọi ngay trước khi push từ khung `from` sang khung `to`. */
export function rememberScroll(from: string, to: string) {
  if (!isMobileViewport()) return
  const tops: Record<string, number> = {}
  for (const el of scrollers()) {
    const name = el.getAttribute(SCROLL_MEMORY_ATTR)
    if (name) tops[name] = el.scrollTop
  }
  saved.delete(from)
  saved.set(from, tops)
  if (saved.size > MAX_ENTRIES) saved.delete(saved.keys().next().value!)
  // Mở lại đúng khung cũ bằng thao tác mới (không phải Back) thì bắt đầu từ đầu.
  saved.delete(to)
  fresh.add(to)
}

/** Gọi sau khi cấp của khung `frame` đã vẽ xong (layout effect). */
export function restoreScroll(frame: string) {
  if (!isMobileViewport()) return
  const tops = saved.get(frame)
  const isFresh = fresh.delete(frame)
  if (tops) {
    saved.delete(frame)
    for (const el of scrollers()) {
      const top = tops[el.getAttribute(SCROLL_MEMORY_ATTR) ?? ""]
      if (top != null) el.scrollTop = top
    }
  } else if (isFresh) {
    for (const el of scrollers()) el.scrollTop = 0
  }
}
