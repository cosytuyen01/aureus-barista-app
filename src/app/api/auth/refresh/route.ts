import { NextRequest, NextResponse } from 'next/server';
import { APP_API_TARGET, APP_AUTH_USE_MOCK } from '@/config/env';
import { clearAuthCookies, setAuthCookies } from '@/modules/auth/utils/auth-cookies';
import { findMockUserById } from '@/modules/auth/mocks';
import { buildMockTokenBundle, readMockRefreshUserId } from '@/modules/auth/utils/auth-mock';
import {
  handleBffNetworkError,
  mapUpstreamError,
  readUpstreamJson,
  requireApiTarget,
  toEnvelope,
  toErrorEnvelope,
} from '@/modules/auth/utils/auth-bff';
import { readAuthStateRoles } from '@/lib/auth/auth-claims';
import {
  AUTH_STATE_KEY,
  REFRESH_COOKIE_NAME,
  SESSION_ID_COOKIE_NAME,
} from '@/modules/auth/constants';

export const dynamic = 'force-dynamic';

type UpstreamRefresh = {
  accessToken?: string;
  refreshToken?: string;
  expiresAt?: string;
  sessionId?: string;
  roles?: string[];
};

/**
 * Refresh token nằm trong cookie httpOnly, còn backend yêu cầu nó trong body.
 * Chỉ route handler đọc được cookie đó nên bước chuyển tiếp này bắt buộc phải
 * ở phía server — proxy chung không làm thay được.
 */
export async function POST(request: NextRequest) {
  const host = request.headers.get('host');
  const refreshToken = request.cookies.get(REFRESH_COOKIE_NAME)?.value;

  if (!refreshToken) {
    const response = toErrorEnvelope('REFRESH_TOKEN_REQUIRED', 'Phiên đăng nhập đã kết thúc', 401);
    clearAuthCookies(response, host);
    return response;
  }

  const sessionId = request.cookies.get(SESSION_ID_COOKIE_NAME)?.value ?? null;

  const authState = request.cookies.get(AUTH_STATE_KEY)?.value;

  return APP_AUTH_USE_MOCK
    ? handleMockRefresh(refreshToken, sessionId, host)
    : handleRealRefresh(refreshToken, host, readAuthStateRoles(authState));
}

async function handleMockRefresh(
  refreshToken: string,
  sessionId: string | null,
  host: string | null,
) {
  // Cấp lại token theo đúng chủ sở hữu của refresh token. Bản trước luôn phát
  // hành token quản trị, biến refresh thành đường leo thang đặc quyền.
  const userId = readMockRefreshUserId(refreshToken);
  const user = userId ? findMockUserById(userId) : undefined;

  if (!user) {
    const response = toErrorEnvelope('REFRESH_TOKEN_INVALID', 'Phiên đăng nhập không hợp lệ', 401);
    clearAuthCookies(response, host);
    return response;
  }

  const bundle = await buildMockTokenBundle(user, sessionId ?? undefined);

  const response = NextResponse.json(
    toEnvelope({ expiresAt: bundle.expiresAt, sessionId: bundle.sessionId, roles: bundle.roles }),
  );
  setAuthCookies(response, bundle, host);
  return response;
}

async function handleRealRefresh(
  refreshToken: string,
  host: string | null,
  previousRoles: string[],
) {
  if (!requireApiTarget('auth/refresh')) {
    return toErrorEnvelope('NETWORK_ERROR', 'Không thể kết nối đến server', 502);
  }

  try {
    const upstream = await fetch(`${APP_API_TARGET}/auth/refresh`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ refreshToken }),
    });

    const raw = await readUpstreamJson(upstream);

    if (!upstream.ok) {
      const { code, message } = mapUpstreamError(raw, upstream.status);

      // Token bị xoay ở tab khác: cookie hiện đã mang token mới, nên giữ phiên
      // và để client thử lại một lần thay vì đá người dùng ra ngoài.
      if (code === 'REFRESH_TOKEN_ROTATED') {
        return toErrorEnvelope(code, message, 409);
      }

      const response = toErrorEnvelope(code, message, 401);
      clearAuthCookies(response, host);
      return response;
    }

    const data = (raw ?? {}) as UpstreamRefresh;
    if (!data.accessToken || !data.expiresAt) {
      const response = toErrorEnvelope('REFRESH_TOKEN_INVALID', 'Phiên đăng nhập đã hết hạn', 401);
      clearAuthCookies(response, host);
      return response;
    }

    // Response thiếu `roles` thì giữ mảng đang có trong authState; ghi đè bằng
    // [] sẽ làm phiên đang tốt thành phiên không có vai trò nào.
    const roles = Array.isArray(data.roles) ? data.roles : previousRoles;

    const response = NextResponse.json(
      toEnvelope({
        expiresAt: data.expiresAt,
        sessionId: data.sessionId ?? '',
        roles,
      }),
    );

    // Backend xoay refresh token mỗi lần gọi — không ghi đè cookie thì lần
    // refresh kế tiếp sẽ gửi token đã chết.
    setAuthCookies(
      response,
      {
        accessToken: data.accessToken,
        refreshToken: data.refreshToken ?? null,
        sessionId: data.sessionId ?? null,
        expiresAt: data.expiresAt,
        roles,
      },
      host,
    );
    return response;
  } catch (err) {
    return handleBffNetworkError('auth/refresh', err);
  }
}
