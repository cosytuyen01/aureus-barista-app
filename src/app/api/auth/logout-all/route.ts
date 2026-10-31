import { NextRequest } from 'next/server';
import { revokeSessionAndClearCookies } from '@/modules/auth/utils/auth-logout';

export const dynamic = 'force-dynamic';

/**
 * Thu hồi mọi phiên của tài khoản — dùng khi nghi ngờ lộ mật khẩu.
 * Backend tự suy ra user từ refresh token, không nhận `userId` từ client.
 */
export async function POST(request: NextRequest) {
  return revokeSessionAndClearCookies(request, {
    allSessions: true,
    loggerPrefix: 'auth/logout-all',
  });
}
