// ============================================================================
// COOKIE
// ============================================================================
// Tiền tố `app_` để không đè session của các app khác chạy cùng localhost —
// cookie trên localhost không phân biệt port. Đổi tiền tố là đổi tên cookie,
// người dùng cũ phải đăng nhập lại một lần.

export const AUTH_COOKIE_NAME = "app_accessToken"
export const REFRESH_COOKIE_NAME = "app_refreshToken"
export const AUTH_STATE_KEY = "app_authState"

/**
 * `sessionId` backend cấp khi đăng nhập — cần gửi lại khi logout để thu hồi
 * đúng phiên này thay vì mọi phiên của tài khoản. Để httpOnly cùng đường dẫn
 * với refresh token: cả hai chỉ có ý nghĩa với các route auth.
 */
export const SESSION_ID_COOKIE_NAME = "app_sessionId"

/** Đường dẫn hẹp cho refresh token: chỉ gửi lên khi gọi chính các route auth. */
export const REFRESH_COOKIE_PATH = "/api/auth"

// ============================================================================
// QUERY KEYS
// ============================================================================
const AUTH_QUERY_KEY = "AUTH"

export const authKeys = {
  all: [AUTH_QUERY_KEY] as const,
  me: [AUTH_QUERY_KEY, "ME"] as const,
} as const
