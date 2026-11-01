import {
  queryOptions,
  useInfiniteQuery,
  useIsMutating,
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query"

import { LIST_QUERY_DEFAULTS } from "@/lib/query/query-client"

import { userServices } from "../services"
import { userKeys } from "./user-keys"
import type {
  User,
  UserCreatePayload,
  UserListParams,
  UserListRawResponse,
  UserSortField,
  UserSortOrder,
} from "../types/user"

export const USERS_INFINITE_PAGE_SIZE = 20
const STALE_TIME = 60 * 1000

export type PagedUsers = { data: User[]; totalItem: number }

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
 * Paginated list — desktop. Service đã kiểm envelope (hỏng thì ném lỗi), hook
 * chỉ đổi tên field sang shape dùng chung.
 */
export function useGetPaginatedUsers(
  params: UserListParams,
  enabled = true
) {
  const isEnabled =
    enabled && params.pageNumber != null && params.pageSize != null

  return useQuery({
    ...usersListQueryOptions(params),
    select: (resp): PagedUsers => ({ data: resp.Data, totalItem: resp.TotalItem }),
    enabled: isEnabled,
  })
}

export interface UseUsersInfiniteListParams {
  keyword?: string | null
  sortBy?: UserSortField
  sortOrder?: UserSortOrder
}

/**
 * Infinite list — mobile. BE không trả pageNumber trong response; tự tính từ
 * `TotalItem` cuối trang + `allPages.length`.
 */
export function useUsersInfiniteList(
  apiParams: UseUsersInfiniteListParams,
  options: { enabled?: boolean } = {}
) {
  const enabled = options.enabled ?? true

  return useInfiniteQuery<UserListRawResponse, Error>({
    queryKey: userKeys.infinite({
      keyword: apiParams.keyword || undefined,
      sortBy: apiParams.sortBy,
      sortOrder: apiParams.sortOrder,
    }),
    initialPageParam: 1,
    queryFn: ({ pageParam }) =>
      userServices.getList({
        pageNumber: pageParam as number,
        pageSize: USERS_INFINITE_PAGE_SIZE,
        keyword: apiParams.keyword || undefined,
        sortBy: apiParams.sortBy,
        sortOrder: apiParams.sortOrder,
      }),
    getNextPageParam: (lastPage, allPages) => {
      const total = lastPage.TotalItem
      const totalPages = Math.ceil(total / USERS_INFINITE_PAGE_SIZE)
      return allPages.length < totalPages ? allPages.length + 1 : null
    },
    enabled,
    staleTime: STALE_TIME,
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
