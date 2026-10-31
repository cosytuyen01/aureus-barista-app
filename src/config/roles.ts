/**
 * Vai trò của ứng dụng — khớp đúng chuỗi backend trả trong `roles: string[]`.
 * Đổi tên một giá trị nghĩa là token thật không khớp và người dùng bị đá về
 * trang đăng nhập. Tier chỉ dùng để hiển thị, sắp xếp và chọn vai trò chính;
 * quyền luôn kiểm theo mã vai trò.
 *
 * Nhãn hiển thị lấy từ `dict.roles.labels` — nhãn chỉ để đọc, không dùng để
 * suy ra quyền.
 */

export const ROLES = {
  Admin: "Admin",
  User: "User",
} as const

export type RoleCode = (typeof ROLES)[keyof typeof ROLES]

export const ROLE_CODES = Object.values(ROLES) as RoleCode[]

export const ROLE_TIER: Record<RoleCode, number> = {
  Admin: 2,
  User: 1,
}

export function isRoleCode(value: unknown): value is RoleCode {
  return typeof value === "string" && ROLE_CODES.includes(value as RoleCode)
}

/**
 * Chọn vai trò đại diện từ danh sách backend trả về.
 *
 * Backend cấp nhiều vai trò cùng lúc nhưng giao diện hiện điều hướng theo một
 * vai trò duy nhất (sidebar, dashboard, menu). Lấy tier cao nhất để người dùng
 * thấy được đầy đủ những gì họ có quyền làm.
 *
 * Trả `null` khi không có vai trò nào hợp lệ; caller phải coi đó là token hỏng.
 */
export function pickPrimaryRole(
  roles: readonly string[] | null | undefined
): RoleCode | null {
  if (!roles?.length) return null

  let primary: RoleCode | null = null
  for (const role of roles) {
    if (!isRoleCode(role)) continue
    if (primary === null || ROLE_TIER[role] > ROLE_TIER[primary]) {
      primary = role
    }
  }

  return primary
}

/**
 * Ma trận vai trò được phép tạo ở form `/users` — chỉ là guardrail UX. Backend
 * vẫn nhận mọi `roles[]` ở `POST /auth/users` nên cần chặn leo thang quyền ở
 * policy phía backend.
 */
export const CREATABLE_ROLES: Partial<Record<RoleCode, readonly RoleCode[]>> = {
  [ROLES.Admin]: [ROLES.Admin, ROLES.User],
}

export function creatableRoles(role: RoleCode): readonly RoleCode[] {
  return CREATABLE_ROLES[role] ?? []
}