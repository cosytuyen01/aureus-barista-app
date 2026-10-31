"use client"

/**
 * Cấp đang xem của một màn mobile đào sâu, giữ trên URL qua nuqs — F5 không mất
 * chỗ, Back phần cứng lùi đúng một cấp, gửi link được. Khai báo cấp bằng
 * `defineMobileStack` (`src/lib/url-state/mobile-stack.ts`) ở cấp module:
 *
 *   const usersStack = defineMobileStack(["team", "member"])
 *   const stack = useMobileStack(usersStack)
 *   stack.open("member", id)   // push
 *   stack.back()               // `router.back()` nếu app đã push, không thì replace
 *
 * Chỉ nhận dãy cấp liền nhau từ cấp nông nhất: `?member=2` mà thiếu `team` thì
 * coi như đang ở danh sách và dọn param thừa bằng `replace`.
 *
 * Vị trí cuộn theo cấp do `scroll-memory.ts` lo: mở cấp mới ở đầu trang, Back
 * về cấp cũ đúng chỗ đang cuộn.
 */

import { useCallback, useEffect, useLayoutEffect, useMemo } from "react"
import { useQueryStates } from "nuqs"

import { useRouter } from "@/lib/navigation"
import {
  consumeBack,
  frameAfter,
  recordPush,
  type MobileStackDef,
  type StackKey,
} from "@/lib/url-state/mobile-stack"
import { restoreScroll } from "@/lib/url-state/scroll-memory"

export type StackHistory = "push" | "replace"

export interface MobileStackLevel<K extends StackKey> {
  key: K
  id: string
}

export interface MobileStack<K extends StackKey> {
  /** Các cấp đang mở, nông → sâu; rỗng = đang ở danh sách. */
  path: readonly MobileStackLevel<K>[]
  depth: number
  top: MobileStackLevel<K> | null
  idOf: (key: K) => string | null
  /** Mở cấp `key` (bỏ các cấp sâu hơn). `replace` cho mở tự động, không do người dùng bấm. */
  open: (key: K, id: string, history?: StackHistory) => void
  back: () => void
  /** Về danh sách, không tạo mục lịch sử — vd sau khi đổi bối cảnh. */
  reset: () => void
}

export function useMobileStack<K extends StackKey>(
  def: MobileStackDef<K>
): MobileStack<K> {
  const router = useRouter()
  const [values, setValues] = useQueryStates(def.parsers, { history: "push" })
  const read = values as Record<K, string | null>
  // nuqs suy kiểu patch qua `Values<…>` — với `K` generic TS không tự rút gọn được.
  const write = setValues as unknown as (
    patch: Partial<Record<K, string | null>>,
    options: { history: StackHistory }
  ) => Promise<URLSearchParams>

  const path = useMemo(() => {
    const out: MobileStackLevel<K>[] = []
    for (const key of def.levels) {
      const id = read[key]
      if (!id) break
      out.push({ key, id })
    }
    return out
    // `read` đổi identity mỗi khi nuqs trả object mới — đúng lúc cần tính lại.
  }, [def.levels, read])

  const depth = path.length

  const clearFrom = useCallback(
    (index: number) =>
      Object.fromEntries(
        def.levels.slice(index).map((key) => [key, null])
      ) as Partial<Record<K, null>>,
    [def.levels]
  )

  // Đổi cấp → trả vị trí cuộn của khung đó (filter không nằm trong `path` nên
  // đổi filter không chạy lại). Khung tính từ state nuqs chứ không từ
  // `window.location`: nuqs ghi URL sau một nhịp throttle, lúc layout effect
  // chạy URL có thể chưa đổi.
  useLayoutEffect(() => {
    const patch = clearFrom(0) as Partial<Record<K, string | null>>
    for (const level of path) patch[level.key] = level.id
    restoreScroll(frameAfter(patch))
  }, [clearFrom, path])

  const hasStray = def.levels.slice(depth).some((key) => read[key] != null)
  useEffect(() => {
    if (hasStray) void write(clearFrom(depth), { history: "replace" })
  }, [clearFrom, depth, hasStray, write])

  const open = useCallback(
    (key: K, id: string, history: StackHistory = "push") => {
      const index = def.levels.indexOf(key)
      if (index < 0 || index > depth) {
        if (process.env.NODE_ENV !== "production") {
          console.warn(
            `[useMobileStack] Không mở được cấp "${key}" khi đang ở độ sâu ${depth} (${def.levels.join(" → ")}).`
          )
        }
        return
      }
      // Bấm lại đúng cấp đang xem (chạm đúp) — không thêm mục lịch sử.
      if (index === depth - 1 && path[index]?.id === id) return

      const patch = {
        ...clearFrom(index + 1),
        [key]: id,
      } as Partial<Record<K, string | null>>
      if (history === "push") recordPush(frameAfter(patch))
      void write(patch, { history })
    },
    [clearFrom, def.levels, depth, path, write]
  )

  const back = useCallback(() => {
    if (consumeBack()) {
      router.back()
      return
    }
    if (depth > 0) void write(clearFrom(depth - 1), { history: "replace" })
  }, [clearFrom, depth, router, write])

  const reset = useCallback(() => {
    void write(clearFrom(0), { history: "replace" })
  }, [clearFrom, write])

  const idOf = useCallback(
    (key: K) => path.find((level) => level.key === key)?.id ?? null,
    [path]
  )

  return useMemo(
    () => ({
      path,
      depth,
      top: path.at(-1) ?? null,
      idOf,
      open,
      back,
      reset,
    }),
    [path, depth, idOf, open, back, reset]
  )
}
