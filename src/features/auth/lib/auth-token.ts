import { AUTH_STATE_KEY } from '../constants';

/**
 * Trạng thái phiên đọc được từ phía client.
 *
 * Access token là cookie httpOnly nên script không đọc được — mọi hàm tự giải
 * mã JWT ở client đều vô dụng. Client chỉ cần biết phiên còn hạn hay không,
 * và thông tin đó nằm ở cookie `app_authState` (không httpOnly). Cookie này
 * còn mang mảng `roles` cho cổng giao diện phía server; client không dùng.
 */

export type AuthState = {
  authenticated: boolean;
  expiresAt: number;
};

export function getAuthState(): AuthState | null {
  if (typeof document === 'undefined') return null;

  const match = document.cookie
    .split('; ')
    .find((c) => c.startsWith(`${AUTH_STATE_KEY}=`));
  if (!match) return null;

  try {
    return JSON.parse(decodeURIComponent(match.slice(AUTH_STATE_KEY.length + 1))) as AuthState;
  } catch {
    return null;
  }
}

export function clearClientAuthState(): void {
  if (typeof document === 'undefined') return;
  const secure = location.protocol === 'https:' ? '; Secure' : '';
  document.cookie = `${AUTH_STATE_KEY}=; path=/; max-age=0; SameSite=Lax${secure}`;
}

/**
 * Dọn phiên phía client. Cookie httpOnly do route `/api/auth/logout` xoá;
 * hàm này chỉ là lớp dự phòng cho `auth_state`.
 */
export function clearSession(): void {
  clearClientAuthState();
}

// ─── Ghi nhớ thông tin đăng nhập (localStorage, không nhạy cảm) ──────────────

const REMEMBERED_USERNAME_KEY = 'app_remembered_username';

export type RememberedLogin = {
  username: string | null;
};

/** Chỉ tên đăng nhập — không bao giờ lưu mật khẩu. */
export function getRememberedLogin(): RememberedLogin {
  if (typeof window === 'undefined') return { username: null };
  return {
    username: localStorage.getItem(REMEMBERED_USERNAME_KEY),
  };
}

export function setRememberedLogin(username: string): void {
  if (typeof window === 'undefined') return;

  const trimmedUsername = username.trim();
  if (trimmedUsername) localStorage.setItem(REMEMBERED_USERNAME_KEY, trimmedUsername);
}

export function clearRememberedLogin(): void {
  if (typeof window === 'undefined') return;
  localStorage.removeItem(REMEMBERED_USERNAME_KEY);
}
