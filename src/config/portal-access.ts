import { ROLES } from "./roles";

export type Portal = "app" | "dev";

/**
 * Quyền vào portal — quyết định bằng vai trò.
 *
 * App Portal mở cho mọi vai trò hợp lệ; Dev Portal (monitoring, cờ tính năng,
 * ui-kit) chỉ dành cho `Admin`. Đây chỉ là cổng điều hướng — dữ liệu vẫn do
 * backend tự kiểm quyền.
 */
export function hasPortalAccess(
  roles: readonly string[],
  portal: Portal,
): boolean {
  if (portal === "app") return roles.length > 0;
  return roles.includes(ROLES.Admin);
}

/** Danh sách portal mà tài khoản này được vào. */
export function getPortalsForRoles(roles: readonly string[]): Portal[] {
  const portals: Portal[] = [];
  if (hasPortalAccess(roles, "app")) portals.push("app");
  if (hasPortalAccess(roles, "dev")) portals.push("dev");
  return portals;
}