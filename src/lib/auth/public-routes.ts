/** Public app routes — no login required (see `src/proxy.ts`). */
export const LANDING_PATH = "/"

/**
 * Các trang con của bề mặt landing (nhóm route `_landing`).
 * Thêm trang landing mới thì phải khai ở đây.
 */
export const LANDING_CHILD_PATHS = [
  "/gioi-thieu",
  "/san-pham",
  "/cong-thuc",
  "/tin-tuc",
  "/lien-he",
  "/nhan-mau",
] as const

const LANDING_PREFIXES = ["/chinh-sach", "/tin-tuc", "/san-pham"] as const

/** `trailingSlash: true` nên `/` và `` cùng khớp. */
export function isLandingPath(pathname: string): boolean {
  const normalized = pathname.replace(/\/+$/, "") || LANDING_PATH

  if (normalized === LANDING_PATH) return true
  if (LANDING_CHILD_PATHS.some((path) => normalized === path)) return true
  return LANDING_PREFIXES.some(
    (prefix) => normalized === prefix || normalized.startsWith(`${prefix}/`)
  )
}

export function isPublicAppPath(pathname: string): boolean {
  return isLandingPath(pathname)
}
