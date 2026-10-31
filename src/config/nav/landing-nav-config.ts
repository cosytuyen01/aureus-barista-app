/**
 * Điều hướng cho bề mặt landing.
 *
 * Cố ý KHÔNG dùng lại `NavSection` của app portal: mô hình đó mang icon,
 * readiness và subgroup lồng nhau để dựng sidebar, còn landing chỉ cần một
 * hàng phẳng.
 *
 * `labelKey` tra trong `dict.landing.nav`.
 */

export type LandingNavItem = {
  key: string
  labelKey: string
  href: string
  /** Khoá mô tả phụ trong `dict.landing.nav`; chỉ hiện ở mục trong panel. */
  descriptionKey?: string
  /**
   * Đệ quy không giới hạn cấp — `NavMenuBar` bung cấp 1 xuống dưới và các cấp
   * sâu hơn sang ngang, nên thêm tầng chỉ là thêm dữ liệu, không sửa render.
   */
  children?: LandingNavItem[]
}

/**
 * Trang chủ mặc định không có mục điều hướng. Thêm mục thì đẩy vào đây — header
 * và menu mobile cùng đọc một danh sách, không khai lại chỗ khác.
 */
export const LANDING_NAV: LandingNavItem[] = []

export const LANDING_LOGIN_HREF = '/auth/login'