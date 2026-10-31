import { NextRequest } from 'next/server';
import { revokeSessionAndClearCookies } from '@/modules/auth/utils/auth-logout';

export const dynamic = 'force-dynamic';

/** Thu hồi đúng phiên hiện tại — `sessionId` lấy từ cookie, không tin client. */
export async function POST(request: NextRequest) {
  return revokeSessionAndClearCookies(request, {
    allSessions: false,
    loggerPrefix: 'auth/logout',
  });
}
