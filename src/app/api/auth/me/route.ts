import { NextRequest, NextResponse } from 'next/server';
import { APP_AUTH_USE_MOCK } from '@/config/env';
import { readAuthClaims } from '@/lib/auth/auth-claims';
import { findMockUserById, toUserProfile } from '@/modules/auth/mocks';
import { forwardBffGetRequest, toEnvelope, toErrorEnvelope } from '@/modules/auth/utils/auth-bff';
import { AUTH_COOKIE_NAME, AUTH_STATE_KEY } from '@/modules/auth/constants';

// Đọc cookie và trả dữ liệu cá nhân — không được cache ở bất kỳ tầng nào.
export const dynamic = 'force-dynamic';

export async function GET(request: NextRequest) {
  const token = request.cookies.get(AUTH_COOKIE_NAME)?.value;
  if (!token) return toErrorEnvelope('UNAUTHORIZED', 'Chưa đăng nhập', 401);

  if (APP_AUTH_USE_MOCK) {
    const claims = readAuthClaims(token, request.cookies.get(AUTH_STATE_KEY)?.value);
    if (!claims) return toErrorEnvelope('UNAUTHORIZED', 'Phiên đăng nhập không hợp lệ', 401);

    const user = findMockUserById(claims.sub);
    if (!user) return toErrorEnvelope('UNAUTHORIZED', 'Tài khoản không tồn tại', 401);

    return NextResponse.json(toEnvelope(toUserProfile(user)), {
      headers: { 'Cache-Control': 'no-store' },
    });
  }

  return forwardBffGetRequest('/auth/me', token, 'auth/me');
}
