import type { RoleCode } from '@/config/roles';

// ─── Login ───────────────────────────────────────────────────────────────────

export type AuthLoginParams = {
  username: string;
  password: string;
};

/**
 * Kết quả `POST /auth/login` sau khi BFF đã tách token ra cookie.
 *
 * Backend KHÔNG trả thông tin người dùng ở bước login — chỉ token, hạn dùng,
 * session và danh sách vai trò. Hồ sơ đầy đủ lấy riêng qua `GET /auth/me`.
 */
export type LoginSession = {
  /** ISO 8601 UTC — thời điểm access token hết hạn. */
  expiresAt: string;
  sessionId: string;
  roles: string[];
};

// ─── Profile ─────────────────────────────────────────────────────────────────

/**
 * Khớp `GET /auth/me`.
 *
 * Sáu trường đầu là những gì backend cam kết trả. Phần còn lại chưa có trong
 * contract nhưng giao diện đã dùng — để optional để màn hình tự thoái lui
 * thay vì vỡ, và bật lên khi backend mở rộng endpoint.
 */
export type UserProfile = {
  userId: string;
  username: string;
  roles: string[];
  fullName: string;
  email?: string | null;
  avatarUrl?: string | null;
};

// ─── Session phía server (giải mã từ JWT) ────────────────────────────────────

/**
 * `roles` giữ nguyên danh sách backend cấp; `primaryRole` là vai trò đại diện
 * dùng để điều hướng giao diện. Giữ cả hai vì kiểm tra quyền cần danh sách đầy
 * đủ, còn sidebar/dashboard chỉ chọn được một.
 */
export type ServerSession = {
  userId: string;
  roles: RoleCode[];
  primaryRole: RoleCode;
};
