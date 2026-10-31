"use client"

import {
  useListDataAdapter,
  type ListData,
  type ListMode,
  type ListPagination,
} from "@/lib/query/list-data"

import type {
  User,
  UserListParams,
  UserSortField,
  UserSortOrder,
} from "../types/user"
import {
  USERS_INFINITE_PAGE_SIZE,
  useGetPaginatedUsers,
  useUsersInfiniteList,
} from "./use-users-query"

export type UsersListDataPagination = ListPagination
export type UsersListMode = ListMode
export type UsersListData = ListData<User>

export type UsersListDataParams = Omit<
  UserListParams,
  "pageNumber" | "pageSize"
>

export function useUsersListData(
  apiParams: UsersListDataParams,
  pagination: UsersListDataPagination,
  mode: UsersListMode,
  enabled = true
): UsersListData {
  const sortBy: UserSortField | undefined = apiParams.sortBy
  const sortOrder: UserSortOrder | undefined = apiParams.sortOrder

  const paginated = useGetPaginatedUsers(
    {
      ...apiParams,
      pageNumber: pagination.pageNumber,
      pageSize: pagination.pageSize,
    },
    enabled && mode === "paginated"
  )
  const infinite = useUsersInfiniteList(
    { keyword: apiParams.keyword ?? null, sortBy, sortOrder },
    {
      enabled: enabled && mode === "infinite",
    }
  )

  return useListDataAdapter({
    mode,
    paginated,
    infinite,
    // Nhánh infinite tải theo cỡ trang cố định của hook, không theo URL.
    pageSize:
      mode === "infinite" ? USERS_INFINITE_PAGE_SIZE : pagination.pageSize,
  })
}
