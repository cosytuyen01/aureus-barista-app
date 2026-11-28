/**
 * Đăng ký cấp chi tiết mobile đang mở.
 *
 * Cấp đang mở khai báo `MobileScreenDescriptor`; `MobileScreenHost` đọc từ
 * store và vẽ thanh Back + tiêu đề + nút Tuỳ chọn. Việc điều hướng vẫn do
 * `useMobileStack` giữ — descriptor chỉ mang nhãn và callback.
 *
 * Store sống ngoài cây React (`mobile-screen-store.ts`) nên cấp đăng ký không
 * mất khi provider remount (StrictMode, `SkeletonLayout` lúc khởi động).
 */

import { useEffect, useMemo, useRef, type ReactNode } from "react"

import {
  mobileScreenSignature,
  useMobileScreenStore,
} from "./mobile-screen-store"
import type {
  MobileScreenDescriptor,
  ResolvedMobileScreen,
} from "./mobile-screen-types"

interface MobileScreenProviderProps {
  /**
   * Khoá phạm vi của scope hiện tại (route + tenant + HTX). Đổi scope thì mọi
   * descriptor đăng ký trước đó mất hiệu lực.
   */
  scopeKey: string
  children: ReactNode
}

export function MobileScreenProvider({
  scopeKey,
  children,
}: MobileScreenProviderProps) {
  const setScope = useMobileScreenStore((state) => state.setScope)

  // Đặt scope TRƯỚC khi con đăng ký — scope phải khớp lúc đăng ký.
  useEffect(() => {
    setScope(scopeKey)
  }, [scopeKey, setScope])

  return <>{children}</>
}

/**
 * Đăng ký descriptor của cấp đang mở.
 *
 * Chỉ cấp ĐANG MỞ mới gọi — cấp cha không đăng ký, nên con luôn thắng.
 * Hook phải được gọi ở cấp component (không phải trong vòng lặp render).
 */
export function useMobileScreenRegistration(
  descriptor: MobileScreenDescriptor | null
): void {
  const register = useMobileScreenStore((state) => state.register)

  // Giữ descriptor mới nhất trong ref: effect chỉ phụ thuộc `ownerKey` nên
  // không đăng ký lại mỗi khi callback đổi identity.
  //
  // Effect không có deps ⇒ đồng bộ sau MỌI lần render.
  const latest = useRef(descriptor)
  useEffect(() => {
    latest.current = descriptor
  })

  const ownerKey = descriptor?.ownerKey ?? null

  /**
   * Chữ ký của phần trình bày: tiêu đề + danh sách thao tác (id + trạng thái).
   *
   * Khi chữ ký đổi (vd dữ liệu về nên thao tác "Xoá" mới cho phép) thì phải
   * ĐĂNG KÝ LẠI — nếu không, store không đổi nên nơi tiêu thụ không render lại
   * và vẫn thấy danh sách thao tác cũ.
   */
  const signature = useMemo(
    () => mobileScreenSignature(descriptor),
    [descriptor]
  )

  useEffect(() => {
    if (!ownerKey) return
    const current = latest.current
    if (!current) return
    // `register` tự lấy scope HIỆN TẠI trong store — không truyền scope từ
    // render trước. Nếu truyền giá trị đóng băng thì lúc scope vừa đổi (đổi
    // HTX, profile tải xong) descriptor được đăng ký với scope cũ và bị loại
    // bỏ ngay ⇒ mất luôn thanh tiêu đề.
    return register(
      {
        ownerKey,
        // `title`/`backLabel`/`actions` có thể là hàm — giữ nguyên để store đọc
        // lúc tiêu thụ (đổi ngôn ngữ hoặc đổi quyền không cần đăng ký lại).
        title: () => {
          const raw = latest.current?.title
          return typeof raw === "function" ? raw() : (raw ?? "")
        },
        backLabel: () => {
          const raw = latest.current?.backLabel
          return typeof raw === "function" ? raw() : (raw ?? "")
        },
        // Callback chạy qua ref nên luôn gọi bản mới nhất.
        onBack: () => latest.current?.onBack(),
        // `run` cũng phải tra qua ref: hành động có thể đổi (vd sau khi tải
        // xong thì mới cho phép xoá) mà không cần đăng ký lại toàn bộ.
        actions: () => {
          const raw = latest.current?.actions
          const list = typeof raw === "function" ? raw() : (raw ?? [])
          return list.map((action) => ({
            ...action,
            run: () => {
              const fresh = latest.current?.actions
              const current =
                typeof fresh === "function" ? fresh() : (fresh ?? [])
              return current.find((a) => a.id === action.id)?.run()
            },
          }))
        },
      }
    )
    // `signature` vào deps: đổi chữ ký (tiêu đề / danh sách thao tác) thì
    // đăng ký lại. KHÔNG đưa `scope` vào deps — scope đổi thì store tự vô hiệu
    // descriptor cũ; con vẫn phải đăng ký lại để lấy scope mới, nhưng việc đó
    // do `setScope` trong provider kích hoạt (store đổi ⇒ con re-render).
  }, [ownerKey, register, signature])
}

/** Đọc descriptor hiện tại — `null` ở gốc danh sách, trên desktop, hay khi scope đổi. */
export function useMobileScreen(): ResolvedMobileScreen | null {
  return useMobileScreenStore((state) => state.resolved)
}
