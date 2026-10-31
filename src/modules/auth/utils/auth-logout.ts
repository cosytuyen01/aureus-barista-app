import { NextRequest, NextResponse } from 'next/server';
import { APP_API_TARGET, APP_AUTH_USE_MOCK } from '@/config/env';
import { clearAuthCookies } from './auth-cookies';
import { toEnvelope } from './auth-bff';
import { REFRESH_COOKIE_NAME, SESSION_ID_COOKIE_NAME } from '../constants';

/**
 * Thu hồi phiên rồi xoá cookie.
 *
 * Cookie LUÔN bị xoá, kể cả khi backend lỗi hay không gọi tới được. Đăng xuất
 * mà vẫn còn cookie là kết cục tệ hơn nhiều so với việc để lại một phiên chưa
 * thu hồi ở server — phiên đó rồi cũng hết hạn, còn người dùng thì đinh ninh
 * mình đã thoát.
 *
 * Backend nhận `refreshToken` trong body và trả 204, nên không có gì để đọc.
 */
export async function revokeSessionAndClearCookies(
  request: NextRequest,
  options: { allSessions: boolean; loggerPrefix: string },
): Promise<NextResponse> {
  const refreshToken = request.cookies.get(REFRESH_COOKIE_NAME)?.value;
  const sessionId = request.cookies.get(SESSION_ID_COOKIE_NAME)?.value;

  if (!APP_AUTH_USE_MOCK && refreshToken && APP_API_TARGET) {
    const endpoint = options.allSessions ? '/auth/logout-all' : '/auth/logout';
    const body = options.allSessions
      ? { refreshToken }
      : { refreshToken, ...(sessionId ? { sessionId } : {}) };

    try {
      await fetch(`${APP_API_TARGET}${endpoint}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      });
    } catch (err) {
      console.error(`[${options.loggerPrefix}] Backend logout failed (cookies still cleared):`, err);
    }
  }

  const response = NextResponse.json(toEnvelope(null));
  clearAuthCookies(response, request.headers.get('host'));
  return response;
}
