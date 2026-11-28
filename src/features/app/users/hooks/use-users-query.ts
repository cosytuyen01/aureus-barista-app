import {
  queryOptions,
  useIsMutating,
  useMutation,
  useQueryClient,
} from "@tanstack/react-query"

import {
  usePagedInfiniteQuery,
  usePagedListQuery,
  type PagedResult,
} from "@/lib/query/paged-query"
import { LIST_QUERY_DEFAULTS } from "@/lib/query/query-client"

import { userServices } from "../services"
import { userKeys } from "./user-keys"
import type {
  User,
  UserCreatePayload,
  UserListParams,
  UserSortField,
  UserSortOrder,
} from "../types/user"

export const USERS_INFINITE_PAGE_SIZE = 20
const STALE_TIME = 60 * 1000

export type PagedUsers = PagedResult<User>

/**
 * Query options for one page of the list, shared by the hook and the `/users`
 * route loader so SSR prefetch and the client read the same cache entry.
 */
export function usersListQueryOptions(params: UserListParams) {
  return queryOptions({
    queryKey: userKeys.listParams(params),
    queryFn: () => userServices.getList(params),
    staleTime: STALE_TIME,
    ...LIST_QUERY_DEFAULTS,
    retry: 1,
  })
}

/**
 * Paginated list — desktop. Cùng key với `usersListQueryOptions` (cache giữ
 * envelope thô, `select` bóc vỏ) nên trang prefetch ở loader được dùng lại.
 */
export function useGetPaginatedUsers(
  params: UserListParams,
  enabled = true
) {
  return usePagedListQuery<User>({
    queryKey: userKeys.listParams(params),
    queryFn: () => userServices.getList(params),
    enabled: enabled && params.pageNumber != null && params.pageSize != null,
    staleTime: STALE_TIME,
  })
}

export interface UseUsersInfiniteListParams {
  keyword?: string | null
  sortBy?: UserSortField
  sortOrder?: UserSortOrder
}

/** Cuộn vô hạn cho danh sách người dùng (mobile). */
export function useUsersInfiniteList(
  apiParams: UseUsersInfiniteListParams,
  options: { enabled?: boolean } = {}
) {
  const params = {
    keyword: apiParams.keyword || undefined,
    sortBy: apiParams.sortBy,
    sortOrder: apiParams.sortOrder,
  }

  return usePagedInfiniteQuery<User>({
    queryKey: userKeys.infinite(params),
    fetchPage: (pageNumber, pageSize) =>
      userServices.getList({ ...params, pageNumber, pageSize }),
    pageSize: USERS_INFINITE_PAGE_SIZE,
    staleTime: STALE_TIME,
    options: { enabled: options.enabled ?? true },
  })
}

function useInvalidateUsers() {
  const queryClient = useQueryClient()
  // `root` phủ cả nhánh paginated lẫn infinite.
  return () => void queryClient.invalidateQueries({ queryKey: userKeys.root })
}

export function useCreateUser() {
  const invalidate = useInvalidateUsers()
  return useMutation<{ userId: string }, Error, UserCreatePayload>({
    mutationKey: [...userKeys.root, "create"],
    mutationFn: (payload) => userServices.create(payload),
    onSuccess: () => invalidate(),
  })
}

export function usePendingUser() {
  const isCreating =
    useIsMutating({ mutationKey: [...userKeys.root, "create"] }) > 0
  return { isCreating }
}
