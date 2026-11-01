import {
  AUTH_COOKIE_NAME,
  AUTH_STATE_KEY,
  LEGACY_REFRESH_COOKIE_PATH,
  REFRESH_COOKIE_NAME,
  REFRESH_COOKIE_PATH,
  SESSION_ID_COOKIE_NAME,
} from '../constants';
import { clearAuthCookie, writeAuthCookie } from '../server/auth-cookie-store.server';

/** Access token backend cấp sống 15 phút; giữ một sàn nhỏ phòng lệch đồng hồ. */
const MIN_ACCESS_COOKIE_MAX_AGE_SECONDS = 30;

export type AuthTokenBundle = {
  accessToken: string;
  refreshToken: string | null;
  sessionId: string | null;
  /** ISO 8601 UTC từ backend. */
  expiresAt: string;
  /** Đúng mảng `roles` backend trả trong response login/refresh. */
  roles: readonly string[];
};

/**
 * Matches JwtSettings:RefreshTokenExpirationDays (default 7). Read per call so
 * a changed environment applies without rebuilding.
 */
export function refreshCookieMaxAgeSeconds(): number {
  return Math.max(Number(process.env.REFRESH_TOKEN_MAX_AGE_DAYS ?? 7) * 24 * 60 * 60, 3600);
}

/**
 * Quy đổi `expiresAt` thành tuổi thọ cookie.
 *
 * Cookie access token phải hết hạn cùng lúc với token bên trong nó. Kéo dài
 * hơn thì trình duyệt cứ gửi token chết cho tới khi cookie tự rụng; ngắn hơn
 * thì phiên trông như đã đăng xuất dù token còn sống.
 */
export function resolveAccessMaxAge(expiresAt: string): number {
  const expiresAtMs = Date.parse(expiresAt);
  if (!Number.isFinite(expiresAtMs)) return MIN_ACCESS_COOKIE_MAX_AGE_SECONDS;

  const seconds = Math.floor((expiresAtMs - Date.now()) / 1000);
  return Math.max(seconds, MIN_ACCESS_COOKIE_MAX_AGE_SECONDS);
}

/**
 * The app runs on one origin, so cookies stay host-only (no `domain`).
 * Refresh token and session id keep a narrow path: the browser only sends them
 * to server functions, never to pages or the data proxy.
 */
export function setAuthCookies(bundle: AuthTokenBundle): void {
  const refreshMaxAge = refreshCookieMaxAgeSeconds();
  const expiresAtMs = Date.parse(bundle.expiresAt);

  writeAuthCookie(AUTH_COOKIE_NAME, bundle.accessToken, {
    httpOnly: true,
    path: '/',
    maxAge: resolveAccessMaxAge(bundle.expiresAt),
  });

  if (bundle.refreshToken) {
    writeAuthCookie(REFRESH_COOKIE_NAME, bundle.refreshToken, {
      httpOnly: true,
      path: REFRESH_COOKIE_PATH,
      maxAge: refreshMaxAge,
    });
  }

  if (bundle.sessionId) {
    writeAuthCookie(SESSION_ID_COOKIE_NAME, bundle.sessionId, {
      httpOnly: true,
      path: REFRESH_COOKIE_PATH,
      maxAge: refreshMaxAge,
    });
  }

  // Cờ đọc được từ client: phân biệt "token hết hạn" với "chưa đăng nhập", cho
  // bộ hẹn giờ biết khi nào làm mới trước hạn, và mang mảng vai trò mà cổng
  // giao diện (`readAuthClaims`) dựa vào. Cookie này người dùng sửa được nên
  // chỉ được dùng để dựng giao diện — backend vẫn tự phân quyền mọi dữ liệu.
  const authState = JSON.stringify({
    authenticated: true,
    expiresAt: Number.isFinite(expiresAtMs) ? expiresAtMs : Date.now(),
    roles: bundle.roles,
  });

  writeAuthCookie(AUTH_STATE_KEY, authState, {
    httpOnly: false,
    path: '/',
    maxAge: refreshMaxAge,
  });

  // Sessions written before the path change still hold copies at the old path.
  clearLegacyRefreshCookies();
}

/** Also clears the copies left at the pre-migration refresh path. */
export function clearAuthCookies(): void {
  clearAuthCookie(AUTH_COOKIE_NAME, '/');
  clearAuthCookie(AUTH_STATE_KEY, '/');
  clearAuthCookie(REFRESH_COOKIE_NAME, REFRESH_COOKIE_PATH);
  clearAuthCookie(SESSION_ID_COOKIE_NAME, REFRESH_COOKIE_PATH);
  clearLegacyRefreshCookies();
}

function clearLegacyRefreshCookies(): void {
  clearAuthCookie(REFRESH_COOKIE_NAME, LEGACY_REFRESH_COOKIE_PATH);
  clearAuthCookie(SESSION_ID_COOKIE_NAME, LEGACY_REFRESH_COOKIE_PATH);
}
