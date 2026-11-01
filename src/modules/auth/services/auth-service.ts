import { ApiRequestError, type ApiResponse } from '@/lib/api/handle-api';
import {
  loginFn,
  logoutAllFn,
  logoutFn,
  meFn,
  type AuthEnvelope,
} from '../server/auth-functions';
import type {
  AuthLoginParams,
  LoginSession,
  UserProfile,
} from '../types';

/**
 * Turns a server-function envelope into the shape callers already handle:
 * success → `ApiResponse`, failure → `ApiRequestError` with the original
 * status, so UI branches on error kind exactly as with the old BFF routes.
 */
export function unwrapAuthEnvelope<T>(
  envelope: AuthEnvelope<T>,
  endpoint: string,
): ApiResponse<T> {
  if (envelope.success) {
    return { success: true, data: envelope.data, message: null };
  }

  const first = envelope.errors[0];
  throw new ApiRequestError(
    first?.code ?? `HTTP_${envelope.status}`,
    first?.message ?? 'Yêu cầu không thực hiện được',
    envelope.status,
    envelope.errors,
    { endpoint },
  );
}

/**
 * Cổng gọi các server function auth.
 *
 * Không gọi thẳng backend: refresh và logout cần refresh token trong body, mà
 * token đó nằm trong cookie httpOnly — chỉ code phía server mới đọc được để
 * chuyển tiếp.
 */
export const authService = {
  async login(params: AuthLoginParams): Promise<ApiResponse<LoginSession>> {
    const envelope = await loginFn({
      data: { username: params.username, password: params.password },
    });
    return unwrapAuthEnvelope(envelope, 'loginFn');
  },

  async getMe(): Promise<ApiResponse<UserProfile>> {
    return unwrapAuthEnvelope(await meFn(), 'meFn');
  },

  async logout(): Promise<void> {
    try {
      await logoutFn();
    } catch (err) {
      // Đăng xuất phải luôn hoàn tất ở phía client kể cả khi route lỗi.
      console.error('[auth] logout error:', err);
    }
  },

  /** Thu hồi mọi phiên — dùng khi nghi ngờ tài khoản bị lộ. */
  async logoutAll(): Promise<void> {
    try {
      await logoutAllFn();
    } catch (err) {
      console.error('[auth] logout-all error:', err);
    }
  },
} as const;
