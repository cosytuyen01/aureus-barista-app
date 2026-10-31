"use client"

import { useEffect, useRef, useState, useTransition } from "react"
import { useRouter } from "@/lib/navigation"
import { Button } from "@/components/ui/button"
import { useT } from "@/lib/i18n/context"
import { clearSession } from "../lib/auth-token"
import { refreshAccessToken } from "../services/auth-session-refresh"
import { ButtonApp } from "@/components/general"
import { APP_ROUTES } from "@/config/routes"

/**
 * Chờ server dựng lại trang xong rồi mới kết luận. Component này vẫn còn trên
 * màn hình thì mới đáng ngờ; đợi một nhịp để lần commit thay cây (khi khôi phục
 * thành công) kịp gỡ nó trước, tránh nháy màn lỗi.
 */
const UNUSABLE_GRACE_MS = 300

/**
 * Khôi phục phiên khi access token đã hết hạn nhưng refresh token còn sống.
 *
 * Access token sống 15 phút, refresh token sống 7 ngày. Cookie access hết hạn
 * đúng lúc token hết hạn, nên chỉ cần rời máy 15 phút rồi tải lại trang là
 * `getServerSession()` trả `null` — nếu lúc đó đá thẳng về login thì người dùng
 * bị đăng xuất mỗi 15 phút dù phiên vẫn hợp lệ.
 *
 * `src/proxy.ts` đã cố ý cho request đi tiếp khi còn cookie `authState`, nhưng
 * Server Component không đặt được cookie nên không tự làm mới tại chỗ được.
 * Đây là mắt xích còn thiếu: đổi token ở phía client rồi render lại từ server.
 *
 * Refresh thành công mà server vẫn không dựng được session (vai trò lạ, cookie
 * không được lưu…) thì layout lại trả đúng component này và React giữ nguyên
 * nó — không có nhánh nào thoát, spinner quay mãi và nút đăng xuất nằm trong
 * shell không được render. Nên khi lần render lại xong mà component còn đó,
 * chuyển sang màn lỗi có nút đăng xuất thay vì thử tiếp.
 */
export function SessionRestorer() {
  const router = useRouter()
  const { dict } = useT()
  const t = dict.auth.session
  const started = useRef(false)
  const refreshRequested = useRef(false)
  const [isPending, startTransition] = useTransition()
  const [unusable, setUnusable] = useState(false)
  const [loggingOut, setLoggingOut] = useState(false)

  useEffect(() => {
    // StrictMode gọi effect hai lần ở dev — chặn để không bắn hai lần refresh,
    // vì backend xoay token và lần thứ hai sẽ dùng token đã chết.
    if (started.current) return
    started.current = true

    void (async () => {
      const restored = await refreshAccessToken()

      if (restored) {
        refreshRequested.current = true
        startTransition(() => router.refresh())
        return
      }

      const loginUrl = new URL(APP_ROUTES.login, window.location.origin)
      loginUrl.searchParams.set("redirect", window.location.pathname)
      window.location.replace(loginUrl.toString())
    })()
  }, [router])

  useEffect(() => {
    if (!refreshRequested.current || isPending) return

    const timer = setTimeout(() => setUnusable(true), UNUSABLE_GRACE_MS)
    return () => clearTimeout(timer)
  }, [isPending])

  async function handleLogout() {
    setLoggingOut(true)
    try {
      // fetch thường, không qua axiosClient: interceptor 401 của nó sẽ thử
      // refresh lại đúng phiên đang hỏng.
      await fetch("/api/auth/logout", {
        method: "POST",
        credentials: "include",
      })
    } catch (error) {
      console.error("[session-restorer] Logout error:", error)
    } finally {
      clearSession()
      window.location.replace(APP_ROUTES.login)
    }
  }

  if (unusable) {
    return (
      <div
        className="flex min-h-screen items-center justify-center px-6"
        role="alert"
      >
        <div className="flex max-w-sm flex-col items-center gap-4 text-center">
          <div className="space-y-1.5">
            <h1 className="text-sm font-semibold tracking-tight">
              {t.unusableTitle}
            </h1>
            <p className="text-sm leading-5 text-muted-foreground">
              {t.unusableDescription}
            </p>
          </div>
          <ButtonApp
            variant="outline"
            size="lg"
            onClick={handleLogout}
            disabled={loggingOut}
          >
            {loggingOut ? t.loggingOut : t.logout}
          </ButtonApp>
        </div>
      </div>
    )
  }

  return (
    <div
      className="flex min-h-screen items-center justify-center px-6"
      role="status"
      aria-live="polite"
    >
      <div className="flex flex-col items-center gap-3 text-center">
        <div className="size-6 animate-spin rounded-full border-2 border-muted-foreground/25 border-t-primary" />
        <p className="text-sm text-muted-foreground">{t.restoring}</p>
      </div>
    </div>
  )
}
