import { SignJWT } from 'jose';
import type { MockUser } from '../mocks';

/**
 * Sinh token cho luồng mock.
 *
 * Claim đặt đúng tên mà backend .NET dùng (`sub`, role schema URI) để
 * `readAuthClaims` chạy trên cùng một đường với token thật — lệch tên claim là
 * loại lỗi chỉ lộ ra khi tắt mock, tức là lúc tốn kém nhất để phát hiện.
 *
 * Vẫn ký HS256 dù cổng không kiểm chữ ký: token phải hợp lệ về cấu trúc, và
 * giữ chỗ sẵn nếu sau này muốn siết lại.
 */

export const MOCK_REFRESH_PREFIX = 'mock-refresh-';

/** Khớp TTL backend công bố trong `docs/api/api-auth.md` (15 phút). */
const ACCESS_TOKEN_TTL_SECONDS = 15 * 60;

const ROLE_CLAIM_URI = 'http://schemas.microsoft.com/ws/2008/06/identity/claims/role';

export type MockTokenBundle = {
  accessToken: string;
  refreshToken: string;
  expiresAt: string;
  sessionId: string;
  roles: string[];
};

function getKey(): Uint8Array {
  const secret = process.env.JWT_SECRET?.trim();
  if (!secret) {
    throw new Error(
      '[auth-mock] JWT_SECRET chưa được cấu hình — không thể ký token mock. Xem .env.example.',
    );
  }
  return new TextEncoder().encode(secret);
}

export async function buildMockTokenBundle(
  user: MockUser,
  sessionId: string = crypto.randomUUID(),
): Promise<MockTokenBundle> {
  const expiresAtMs = Date.now() + ACCESS_TOKEN_TTL_SECONDS * 1000;

  const accessToken = await new SignJWT({
    [ROLE_CLAIM_URI]: user.roles,
  })
    .setProtectedHeader({ alg: 'HS256', typ: 'JWT' })
    .setSubject(user.userId)
    .setIssuedAt()
    .setExpirationTime(Math.floor(expiresAtMs / 1000))
    .sign(getKey());

  return {
    accessToken,
    refreshToken: buildMockRefreshToken(user.userId),
    expiresAt: new Date(expiresAtMs).toISOString(),
    sessionId,
    roles: user.roles,
  };
}

export function buildMockRefreshToken(userId: string): string {
  return `${MOCK_REFRESH_PREFIX}${userId}`;
}

export function readMockRefreshUserId(refreshToken: string): string | null {
  if (!refreshToken.startsWith(MOCK_REFRESH_PREFIX)) return null;
  const id = refreshToken.slice(MOCK_REFRESH_PREFIX.length);
  return id || null;
}
