import { ROLES, type RoleCode } from "@/config/roles"
import { APP_ROUTES } from "@/config/routes"
import type { NavLink, NavSection } from "./nav-config"

/**
 * Menu App Portal theo vai trò.
 *
 * Nhãn mục tra `dict.nav[labelKey]`, tên nhóm tra `dict.navSections`.
 *
 * Mục chưa có `page.tsx` phải khai `readiness: "none"` để sidebar hiển thị mà
 * vô hiệu hoá, thay vì dẫn người dùng tới 404. Thêm màn hình thì bỏ
 * `readiness` khỏi mục tương ứng.
 */
const ready = (
  key: string,
  path: string,
  iconKey: NavLink["iconKey"]
): NavLink => ({ type: "link", key, labelKey: key, path, iconKey })

const DASHBOARD = ready("dashboard", APP_ROUTES.dashboard, "DashboardBrowsingIcon")
const USERS = ready("users", APP_ROUTES.users, "UserGroupIcon")

export function getAppNav(role: RoleCode): NavSection[] {
  const sections: NavSection[] = [{ key: "menu", items: [DASHBOARD] }]

  if (role === ROLES.Admin) {
    sections.push({ key: "system", labelKey: "system", items: [USERS] })
  }

  return sections
}