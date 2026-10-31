/** Public app routes — no login required (see `src/proxy.ts`). */
export const LANDING_PATH = "/";

/**
 * Các trang con của bề mặt landing (nhóm route `src/app/(landing)`).
 * Thêm trang landing mới thì phải khai ở đây, nếu không `src/proxy.ts` sẽ đẩy
 * người dùng chưa đăng nhập về màn hình đăng nhập.
 */
export const LANDING_CHILD_PATHS = [] as const;

/** `trailingSlash: true` nên `/` và `` cùng khớp. */
export function isLandingPath(pathname: string): boolean {
  const normalized = pathname.replace(/\/+$/, "") || LANDING_PATH;

  return (
    normalized === LANDING_PATH ||
    LANDING_CHILD_PATHS.some((path) => normalized === path)
  );
}

export function isPublicAppPath(pathname: string): boolean {
  return isLandingPath(pathname);
}