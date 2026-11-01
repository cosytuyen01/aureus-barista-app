import { createSearchParser } from "./search-schemas"

import { rememberScroll } from "./scroll-memory"

/**
 * Điều hướng đào sâu trên mobile giữ trên URL — mỗi cấp một param mang tên
 * thực thể (`?team=1&member=2`). Khoá filter dùng hậu tố `Id`
 * (`teamId`) nên không đụng khoá cấp.
 *
 * File này thuần (không React): parser id, khai báo stack và "sổ khung" — danh
 * sách URL do app tự `push`. Nút "‹" trong app chỉ được `router.back()` khi URL
 * hiện tại đúng là khung app vừa push; mở thẳng bằng link hoặc sau F5 thì mục
 * lịch sử phía dưới có thể là trang khác, `back()` sẽ đá người dùng khỏi app.
 *
 * Sổ nằm ở cấp module (không trong `useRef` của từng hook) nên sống qua
 * remount, đổi breakpoint và được dùng chung giữa các hook cùng chạm một URL.
 * F5 xoá sổ → "‹" lùi tại chỗ bằng `replace`: an toàn, chỉ để lại một mục lịch
 * sử thừa.
 */

export const STACK_KEYS = ["user"] as const

export type StackKey = (typeof STACK_KEYS)[number]
export type StackValues = Partial<Record<StackKey, string | null>>

/** GUID của BE và mã mock (`TO-01`); chặn `/`, `..`, chuỗi quá dài trước khi id đi vào path API. */
const ENTITY_ID = /^[A-Za-z0-9_-]{1,64}$/

export const parseAsEntityId = createSearchParser<string>({
  parse: (raw: string) => (ENTITY_ID.test(raw) ? raw : null),
  serialize: (id: string) => id,
})

/** Thứ tự cấp, nông → sâu. Khai báo ở cấp module để parser có identity ổn định. */
export function defineMobileStack<const K extends StackKey>(
  levels: readonly K[]
) {
  const parsers = Object.fromEntries(
    levels.map((key) => [key, parseAsEntityId])
  ) as Record<K, typeof parseAsEntityId>
  return { levels, parsers }
}

export type MobileStackDef<K extends StackKey> = ReturnType<
  typeof defineMobileStack<K>
>

/**
 * URL chuẩn hoá — so được dù param được ghi theo thứ tự khác, và dù link viết
 * `/users?…` trong khi trình duyệt hiện `/users/?…` (URL trang có `/` cuối).
 */
function frameOf(pathname: string, params: URLSearchParams): string {
  const path = pathname.replace(/\/+$/, "") || "/"
  const query = [...params.entries()]
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([key, value]) => `${key}=${encodeURIComponent(value)}`)
    .join("&")
  return query ? `${path}?${query}` : path
}

/** URL sẽ có sau khi áp `patch` lên URL hiện tại (`null` = bỏ khoá). */
export function frameAfter(patch: StackValues): string {
  const params = new URLSearchParams(window.location.search)
  for (const [key, value] of Object.entries(patch)) {
    if (value) params.set(key, value)
    else params.delete(key)
  }
  return frameOf(window.location.pathname, params)
}

/** Link tới cấp của màn khác — dùng làm `href` và làm khung cho `recordPush`. */
export function stackHref(pathname: string, values: StackValues): string {
  const params = new URLSearchParams()
  for (const key of STACK_KEYS) {
    const value = values[key]
    if (value) params.set(key, value)
  }
  return frameOf(pathname, params)
}

const MAX_FRAMES = 50
const pushedFrames: string[] = []

/**
 * Gọi ngay trước khi đổi URL bằng `history: "push"` — đồng thời lưu vị trí cuộn
 * của khung đang rời (`scroll-memory.ts`) để Back về đúng chỗ.
 */
export function recordPush(frame: string) {
  rememberScroll(frameNow(), frame)
  pushedFrames.push(frame)
  if (pushedFrames.length > MAX_FRAMES) pushedFrames.shift()
}

/** URL hiện tại, chuẩn hoá như khung trong sổ. */
export function frameNow(): string {
  return frameOf(
    window.location.pathname,
    new URLSearchParams(window.location.search)
  )
}

/**
 * App `replace` URL đang là khung đã push (vd đổi dòng khi sheet đang mở) —
 * cập nhật khung trên cùng theo URL mới để lần đóng sau vẫn `router.back()` được.
 */
export function replaceTopFrame(from: string, to: string) {
  if (pushedFrames.at(-1) === from) pushedFrames[pushedFrames.length - 1] = to
}

/**
 * `true` khi URL hiện tại là khung app đã push → `router.back()` lùi đúng một
 * cấp. Khung phía trên URL hiện tại là dấu vết của Back phần cứng (không nghe
 * `popstate` được ở đây) nên cắt bỏ trước khi so.
 *
 * URL đổi sau khi push (vd sửa filter khi sheet đang mở) thì không khớp → trả
 * `false`, nơi gọi lùi bằng `replace` để không làm mất thay đổi đó.
 */
export function consumeBack(): boolean {
  const current = frameNow()
  while (pushedFrames.length > 0 && pushedFrames.at(-1) !== current) {
    pushedFrames.pop()
  }
  if (pushedFrames.length === 0) return false
  pushedFrames.pop()
  return true
}
