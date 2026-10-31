/**
 * Registry đường dẫn asset tĩnh trong `public/`.
 * Component dùng logo/ảnh nền/placeholder phải import từ đây thay vì hardcode.
 */

import { ROLE_CODES, ROLE_TIER, type RoleCode } from "./roles"

export const APP_LOGO = {
  /** Logo vuông, dùng khi sidebar thu gọn và làm favicon-ish. */
  icon: "/logo/logo.svg",
  /** Logo ngang kèm slogan — nền sáng. */
  horizontal: "/logo/logo.svg",
  /** Logo ngang kèm slogan — nền tối. */
  horizontalDark: "/logo/logo.svg",
} as const

/** Ảnh thay thế khi thiếu ảnh thật. */
export const FALLBACK_IMAGES = {
  noImage: "/images/no-image.jpg",
  avatar: "/images/no-image.jpg",
} as const

/**
 * Ảnh đại diện mặc định theo vai trò, khi người dùng chưa có ảnh riêng.
 * Số trong tên file chính là `ROLE_TIER` — đổi tier thì đổi tên file theo.
 */
export const ROLE_AVATARS = Object.fromEntries(
  ROLE_CODES.map((role) => [role, `/images/avatar-${ROLE_TIER[role]}.webp`])
) as Readonly<Record<RoleCode, string>>

/** Nền trang (portal mobile / tablet). */
export const APP_PAGE_IMAGES = {
  /** Nền trang chủ / nội dung. */
  background: "/images/bg-page.png",
} as const