import { decodeJwt, type JWTPayload } from "jose"
import { isRoleCode, pickPrimaryRole, type RoleCode } from "@/config/roles"

/**
 * Dựng claim cho cổng giao diện — nguồn sự thật cho cả proxy lẫn server
 * component.
 *
 * `sub` và `exp` đọc từ access token. Vai trò thì KHÔNG: lấy từ cookie
 * `authState`, nơi route login/refresh ghi đúng mảng `roles` backend trả trong
 * response. Tên claim và kiểu dữ liệu của vai trò trong JWT do backend quyết
 * định (một vai trò là chuỗi, nhiều vai trò là mảng, tên claim theo URI của
 * .NET) nên không đáng làm chỗ dựa.
 *
 * KHÔNG kiểm chữ ký. Token do backend ký bằng khoá riêng của nó; app này không
 * giữ khoá đó. `authState` cũng sửa được từ trình duyệt. Cổng ở đây chỉ quyết
 * định điều hướng và dựng khung giao diện — mọi truy cập dữ liệu vẫn phải qua
 * backend và backend tự xác thực. Cookie giả cùng lắm dựng được cái vỏ rỗng.
 *
 * Vẫn kiểm `exp` tại chỗ: không kiểm thì cổng mất hết ý nghĩa, người dùng sẽ
 * đi tiếp với token chết rồi mới nhận 401 rải rác ở từng widget.
 *
 * Đặt tại `lib/auth` (không phải `modules/auth`) để proxy import được mà không
 * kéo theo module phía client, và giữ được edge runtime.
 */

export type AuthClaims = {
  sub: string
  roles: RoleCode[]
  primaryRole: RoleCode
}

const NAME_ID_CLAIM_URI =
  "http://schemas.xmlsoap.org/ws/2005/05/identity/claims/nameidentifier"

/**
 * Mảng `roles` trong giá trị thô của cookie `authState`. Trả mảng rỗng khi
 * thiếu cookie, JSON hỏng hoặc không có trường `roles` — phiên ghi trước khi
 * có trường này sẽ rơi vào đây và được `SessionRestorer` làm mới.
 */
export function readAuthStateRoles(raw: string | null | undefined): string[] {
  if (!raw) return []

  try {
    const roles = (JSON.parse(raw) as { roles?: unknown } | null)?.roles
    return Array.isArray(roles)
      ? roles.filter((role): role is string => typeof role === "string")
      : []
  } catch {
    return []
  }
}

function extractClaims(
  payload: JWTPayload,
  authStateRaw: string | null | undefined
): AuthClaims | null {
  const sub = String(payload[NAME_ID_CLAIM_URI] ?? payload.sub ?? "")
  if (!sub) return null

  const roles = readAuthStateRoles(authStateRaw).filter(isRoleCode)
  const primaryRole = pickPrimaryRole(roles)
  if (!primaryRole) return null

  return { sub, roles, primaryRole }
}

export function readAuthClaims(
  token: string,
  authStateRaw: string | null | undefined
): AuthClaims | null {
  try {
    const payload = decodeJwt(token)

    // clockTolerance 5s — bù lệch giờ nhẹ giữa máy backend và máy chạy app.
    if (
      typeof payload.exp === "number" &&
      payload.exp * 1000 <= Date.now() - 5000
    ) {
      return null
    }

    return extractClaims(payload, authStateRaw)
  } catch {
    return null
  }
}
