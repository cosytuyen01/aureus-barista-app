'use client';

import { createContext, useContext, useMemo, type ReactNode } from 'react';
import type { ServerSession } from '../types';
import { useMe } from '../hooks/use-auth-query';
import type { UserProfile } from '../types';

/**
 * Phiên đăng nhập cho cây client.
 *
 * `session` đến từ Server Component (đã giải mã token) nên vai trò có ngay ở
 * lần render đầu — sidebar không nhấp nháy. `profile` nạp sau qua React Query
 * chỉ để lấy tên/email/avatar.
 *
 * Cố ý dùng Context chứ không phải Zustand: store singleton ở phạm vi module
 * nếu lọt vào server bundle sẽ dùng chung state giữa các request, làm rò rỉ
 * dữ liệu giữa những người dùng khác nhau.
 */

type AuthSessionValue = {
  session: ServerSession;
  profile: UserProfile | null;
  isProfileLoading: boolean;
  /** `/auth/me` hỏng khi chưa có dữ liệu — màn cần hồ sơ phải báo lỗi. */
  profileError: Error | null;
};

const AuthSessionContext = createContext<AuthSessionValue | null>(null);

export function AuthSessionProvider({
  session,
  children,
}: {
  session: ServerSession;
  children: ReactNode;
}) {
  const { data: profile, isLoading, error } = useMe();

  const value = useMemo<AuthSessionValue>(
    () => ({
      session,
      profile: profile ?? null,
      isProfileLoading: isLoading,
      profileError: profile ? null : error,
    }),
    [session, profile, isLoading, error],
  );

  return <AuthSessionContext.Provider value={value}>{children}</AuthSessionContext.Provider>;
}

export function useAuthSession(): AuthSessionValue {
  const ctx = useContext(AuthSessionContext);
  if (!ctx) {
    throw new Error('useAuthSession phải nằm trong <AuthSessionProvider>');
  }
  return ctx;
}
