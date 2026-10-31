import { cache } from "react"
import { cookies } from "next/headers"
import { readAuthClaims } from "@/lib/auth/auth-claims"
import { AUTH_COOKIE_NAME, AUTH_STATE_KEY } from "../constants"
import type { ServerSession } from "../types"

/**
 * Phiên đăng nhập đọc từ cookie ở phía server.
 *
 * `cache()` gộp các lần gọi trong cùng một request — layout, page và
 * generateMetadata dùng chung một lần verify.
 *
 * Đây là nguồn sự thật cho `role` khi render: layout đọc rồi truyền xuống shell
 * dưới dạng prop, nhờ vậy sidebar không nhấp nháy sau mỗi lần điều hướng cứng.
 */
export const getServerSession = cache(
  async (): Promise<ServerSession | null> => {
    const cookieStore = await cookies()
    const token = cookieStore.get(AUTH_COOKIE_NAME)?.value
    if (!token) return null

    const claims = readAuthClaims(
      token,
      cookieStore.get(AUTH_STATE_KEY)?.value
    )
    if (!claims) return null

    return {
      userId: claims.sub,
      roles: claims.roles,
      primaryRole: claims.primaryRole,
    }
  }
)
