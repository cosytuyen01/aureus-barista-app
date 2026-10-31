import axiosClient, { axiosPublic } from '@/lib/api/axios';
import { handleApiOK, type ApiResponse } from '@/lib/api/handle-api';
import type {
  AuthLoginParams,
  LoginSession,
  UserProfile,
} from '../types';

/**
 * Cổng gọi các route BFF `/api/auth/*`.
 *
 * Không gọi thẳng backend: `/auth/refresh` và `/auth/logout` cần refresh token
 * trong body, mà token đó nằm trong cookie httpOnly — chỉ route handler phía
 * server mới đọc được để chuyển tiếp.
 */
export const authService = {
  async login(params: AuthLoginParams): Promise<ApiResponse<LoginSession>> {
    return handleApiOK<LoginSession>(await axiosPublic.post('/api/auth/login', params));
  },

  async getMe(): Promise<ApiResponse<UserProfile>> {
    return handleApiOK<UserProfile>(await axiosClient.get('/api/auth/me'));
  },

  async logout(): Promise<void> {
    try {
      await axiosClient.post('/api/auth/logout');
    } catch (err) {
      // Đăng xuất phải luôn hoàn tất ở phía client kể cả khi route lỗi.
      console.error('[auth] logout error:', err);
    }
  },

  /** Thu hồi mọi phiên — dùng khi nghi ngờ tài khoản bị lộ. */
  async logoutAll(): Promise<void> {
    try {
      await axiosClient.post('/api/auth/logout-all');
    } catch (err) {
      console.error('[auth] logout-all error:', err);
    }
  },
} as const;
