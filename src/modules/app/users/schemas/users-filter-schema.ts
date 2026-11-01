import {
  paginationParsers,
  parseAsStringLiteral,
} from "@/lib/url-state/search-schemas"

import {
  USER_SORT_FIELDS,
  type UserSortField,
  type UserSortOrder,
} from "../types/user"

export { USER_SORT_FIELDS }
export type { UserSortField, UserSortOrder }

/**
 * Bộ lọc màn Người dùng trên URL — dùng `paginationParsers()` chung,
 * chỉ siết `sortBy` về đúng 3 field BE sort được (mặc định `CreatedAt`) để giá
 * trị lạ trên URL không lọt vào query.
 */
export const usersFilterParsers = {
  ...paginationParsers(),
  sortBy: parseAsStringLiteral(USER_SORT_FIELDS).withDefault("CreatedAt"),
}

/**
 * Phần filter UI được phép đổi — screen nhận một `onFiltersChange(patch)` duy
 * nhất và tự quyết quy tắc kèm theo (đổi filter thì về trang 1).
 */
export type UsersFilterPatch = Partial<{
  pageNumber: number
  pageSize: number
  keyword: string
  sortBy: UserSortField
  sortOrder: UserSortOrder
}>

/**
 * Patch "không lọc" — `useListEmptyState` dùng để biết đang lọc hay không và
 * để xoá lọc.
 */
export const usersClearedFilters = {
  keyword: "",
} satisfies UsersFilterPatch
