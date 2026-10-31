import { NextResponse } from 'next/server';
import { getRootDomain, isSingleOriginHost } from '@/lib/auth/login-redirect';
import {
  AUTH_COOKIE_NAME,
  AUTH_STATE_KEY,
  REFRESH_COOKIE_NAME,
  REFRESH_COOKIE_PATH,
  SESSION_ID_COOKIE_NAME,
} from '../constants';

/** Khớp JwtSettings:RefreshTokenExpirationDays (mặc định 7). */
const REFRESH_COOKIE_MAX_AGE_SECONDS = Math.max(
  Number(process.env.REFRESH_TOKEN_MAX_AGE_DAYS ?? 7) * 24 * 60 * 60,
  3600,
);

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
 * Hai portal nằm trên hai subdomain (`app.` / `dev.`), nên cookie phải gắn ở
 * domain gốc — nếu không, đăng nhập ở app rồi chuyển sang dev sẽ mất phiên.
 * Host một-origin (localhost, *.vercel.app, apex domain) thì để trống để
 * trình duyệt tự gán đúng host hiện tại.
 */
function resolveCookieDomain(host: string | null): string | undefined {
  if (!host || isSingleOriginHost(host)) return undefined;
  const rootDomain = getRootDomain(host);
  return rootDomain ? `.${rootDomain}` : undefined;
}

/**
 * Quy đổi `expiresAt` thành tuổi thọ cookie.
 *
 * Cookie access token phải hết hạn cùng lúc với token bên trong nó. Kéo dài
 * hơn thì trình duyệt cứ gửi token chết cho tới khi cookie tự rụng; ngắn hơn
 * thì phiên trông như đã đăng xuất dù token còn sống.
 */
function resolveAccessMaxAge(expiresAt: string): number {
  const expiresAtMs = Date.parse(expiresAt);
  if (!Number.isFinite(expiresAtMs)) return MIN_ACCESS_COOKIE_MAX_AGE_SECONDS;

  const seconds = Math.floor((expiresAtMs - Date.now()) / 1000);
  return Math.max(seconds, MIN_ACCESS_COOKIE_MAX_AGE_SECONDS);
}

export function setAuthCookies(
  response: NextResponse,
  bundle: AuthTokenBundle,
  host?: string | null,
): void {
  const isProduction = process.env.NODE_ENV === 'production';
  const domain = resolveCookieDomain(host ?? null);
  const expiresAtMs = Date.parse(bundle.expiresAt);

  // sameSite 'lax' thay vì 'strict': 'strict' chặn cookie ở điều hướng cấp cao
  // đến từ site khác, nên link trong email trỏ vào trang nội bộ sẽ bị đá
  // về login một nhịp. 'lax' vẫn chặn CSRF cho request ghi.
  const base = { secure: isProduction, sameSite: 'lax', domain } as const;

  response.cookies.set(AUTH_COOKIE_NAME, bundle.accessToken, {
    ...base,
    httpOnly: true,
    path: '/',
    maxAge: resolveAccessMaxAge(bundle.expiresAt),
  });

  if (bundle.refreshToken) {
    response.cookies.set(REFRESH_COOKIE_NAME, bundle.refreshToken, {
      ...base,
      httpOnly: true,
      path: REFRESH_COOKIE_PATH,
      maxAge: REFRESH_COOKIE_MAX_AGE_SECONDS,
    });
  }

  if (bundle.sessionId) {
    response.cookies.set(SESSION_ID_COOKIE_NAME, bundle.sessionId, {
      ...base,
      httpOnly: true,
      path: REFRESH_COOKIE_PATH,
      maxAge: REFRESH_COOKIE_MAX_AGE_SECONDS,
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

  response.cookies.set(AUTH_STATE_KEY, authState, {
    ...base,
    httpOnly: false,
    path: '/',
    maxAge: REFRESH_COOKIE_MAX_AGE_SECONDS,
  });
}

export function clearAuthCookies(response: NextResponse, host?: string | null): void {
  const domain = resolveCookieDomain(host ?? null);
  response.cookies.set(AUTH_COOKIE_NAME, '', { path: '/', maxAge: 0, domain });
  response.cookies.set(REFRESH_COOKIE_NAME, '', { path: REFRESH_COOKIE_PATH, maxAge: 0, domain });
  response.cookies.set(SESSION_ID_COOKIE_NAME, '', { path: REFRESH_COOKIE_PATH, maxAge: 0, domain });
  response.cookies.set(AUTH_STATE_KEY, '', { path: '/', maxAge: 0, domain });
}
