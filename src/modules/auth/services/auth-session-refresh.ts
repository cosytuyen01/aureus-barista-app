import { clearSession } from '../lib/auth-token';
import { isPublicAppPath } from '@/lib/auth/public-routes';
import { refreshFn } from '../server/auth-functions';

let refreshInFlight: Promise<boolean> | null = null;

/** HTTP-like status of a refresh attempt: 200 on success, the envelope status otherwise. */
async function postRefresh(): Promise<number> {
  const envelope = await refreshFn();
  return envelope.success ? 200 : envelope.status;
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
      let status = await postRefresh();

      if (status === 409) {
        status = await postRefresh();
      }

      if (status !== 200) {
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
