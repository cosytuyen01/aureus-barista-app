import type { UserListParams } from "../types/user"

/**
 * Khoá cache Users. Paginated và infinite tách nhánh vì shape cache khác nhau;
 * `userKeys.root` phủ cả hai khi invalidate. Đăng xuất gọi `queryClient.clear()`
 * nên đổi tài khoản trên cùng trình duyệt không đọc trúng cache cũ.
 */
export const userKeys = {
  root: ["users"] as const,
  lists: () => [...userKeys.root, "list"] as const,
  listParams: (params: UserListParams) => [...userKeys.lists(), params] as const,
  infinite: (params: Omit<UserListParams, "pageNumber" | "pageSize">) =>
    [...userKeys.root, "infinite", params] as const,
} as const
