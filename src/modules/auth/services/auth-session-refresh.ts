import { clearSession } from '../lib/auth-token';
import { isPublicAppPath } from '@/lib/auth/public-routes';

let refreshInFlight: Promise<boolean> | null = null;

async function postRefresh(): Promise<Response> {
  return fetch('/api/auth/refresh', { method: 'POST', credentials: 'include' });
}

/**
 * Làm mới access token.
 *
 * Gộp các lời gọi trùng nhau trong cùng một tab qua `refreshInFlight`, nhưng
 * nhiều tab thì không gộp được — chúng dùng chung cookie mà mỗi tab chạy một
 * bản JS riêng. Backend xoay refresh token nên khi hai tab cùng gọi, chỉ một
 * tab thắng, tab còn lại nhận `REFRESH_TOKEN_ROTATED` (409).
 *
 * Trường hợp đó không phải phiên hỏng: tab thắng vừa ghi token mới vào cookie,
 * nên gọi lại một lần là được token hợp lệ. Không thử lại thì người dùng bị
 * đăng xuất chỉ vì lỡ mở hai tab.
 */
export async function refreshAccessToken(): Promise<boolean> {
  if (refreshInFlight) return refreshInFlight;

  refreshInFlight = (async () => {
    try {
      let response = await postRefresh();

      if (response.status === 409) {
        response = await postRefresh();
      }

      if (!response.ok) {
        clearSession();
        return false;
      }

      void import('../lib/auth-refresh-scheduler').then((m) => m.restartRefreshScheduler());
      return true;
    } catch (error) {
      console.error('[auth-session-refresh] Refresh error:', error);
      return false;
    } finally {
      refreshInFlight = null;
    }
  })();

  return refreshInFlight;
}

export function redirectToLogin(): void {
  if (typeof window === 'undefined') return;
  const path = window.location.pathname;
  if (path.startsWith('/auth/login') || isPublicAppPath(path)) return;
  const loginUrl = new URL('/auth/login', window.location.origin);
  loginUrl.searchParams.set('redirect', path);
  window.location.href = loginUrl.toString();
}
