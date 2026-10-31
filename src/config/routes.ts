/**
 * Đường dẫn các trang đã có `page.tsx` (URL người dùng thấy, không có tiền tố
 * `/app` của thư mục). Code điều hướng dùng hằng ở đây thay vì viết tay chuỗi
 * — đổi URL một trang chỉ sửa một chỗ. Menu (`config/nav/*`) giữ cấu hình riêng
 * vì kèm nhãn, icon và trạng thái sẵn sàng.
 *
 * Tham số cấp đào sâu mobile dựng bằng `stackHref` (`@/lib/url-state/mobile-stack`);
 * tham số lọc dựng bằng `routeWithQuery`.
 */

export const APP_ROUTES = {
  dashboard: "/dashboard",
  users: "/users",
  login: "/auth/login",
} as const

export type AppRoute = (typeof APP_ROUTES)[keyof typeof APP_ROUTES]

/** `routeWithQuery(APP_ROUTES.users, { role })` → `/users?role=…`; giá trị rỗng bị bỏ. */
export function routeWithQuery(
  path: AppRoute,
  query: Record<string, string | null | undefined>
): string {
  const params = new URLSearchParams()
  for (const [key, value] of Object.entries(query)) {
    if (value) params.set(key, value)
  }
  const search = params.toString()
  return search ? `${path}?${search}` : path
}
