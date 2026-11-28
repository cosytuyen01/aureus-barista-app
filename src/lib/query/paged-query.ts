/**
 * Query dùng chung cho các endpoint danh sách phân trang của BE (envelope
 * `{ Success, Data, Message, TotalItem }`, xem `getPaged`).
 *
 * - `usePagedListQuery`: một trang cho bảng desktop, trả `{ data, totalItem }`.
 * - `usePagedInfiniteQuery`: cuộn vô hạn cho mobile, nối các trang.
 * - `usePagedInfiniteList`: như trên nhưng trả sẵn danh sách đã nối, cho UI
 *   cuộn vô hạn đứng riêng (sheet chọn người, danh sách thành viên).
 *
 * Query key, tham số API và `staleTime` vẫn do hook của module quyết định; các
 * hook này chỉ gom phần cơ khí giống nhau giữa các module.
 */

import { useMemo } from "react"
import {
  useInfiniteQuery,
  useQuery,
  type InfiniteData,
  type QueryKey,
  type UseInfiniteQueryOptions,
  type UseInfiniteQueryResult,
} from "@tanstack/react-query"

import type { PagedEnvelope } from "@/lib/api/raw-api"

import { LIST_QUERY_DEFAULTS } from "./query-client"

// ─── Danh sách phân trang (desktop) ──────────────────────────────────────────

/** Một trang đã bỏ vỏ envelope — hình dạng `useListDataAdapter` đọc. */
export interface PagedResult<T> {
  data: T[]
  totalItem: number
}

function toPagedResult<T>(resp: PagedEnvelope<T>): PagedResult<T> {
  return { data: resp.Data, totalItem: resp.TotalItem }
}

interface UsePagedListQueryArgs<T> {
  queryKey: QueryKey
  queryFn: () => Promise<PagedEnvelope<T>>
  enabled?: boolean
  staleTime?: number
}

/**
 * Một trang danh sách server-side. Service đã kiểm envelope (hỏng thì ném
 * lỗi, không trả rỗng); hook đổi sang `{ data, totalItem }` và giữ dòng cũ
 * trong lúc tải trang/bộ lọc mới (`LIST_QUERY_DEFAULTS`).
 */
export function usePagedListQuery<T>({
  queryKey,
  queryFn,
  enabled = true,
  staleTime,
}: UsePagedListQueryArgs<T>) {
  return useQuery({
    queryKey,
    queryFn,
    select: toPagedResult<T>,
    enabled,
    staleTime,
    ...LIST_QUERY_DEFAULTS,
    retry: 1,
  })
}

// ─── Cuộn vô hạn (mobile) ────────────────────────────────────────────────────

/** Tuỳ chọn TanStack mà hook module được phép ghi đè (thường là `enabled`). */
export type PagedInfiniteOptions<T> = Partial<
  UseInfiniteQueryOptions<
    PagedEnvelope<T>,
    Error,
    InfiniteData<PagedEnvelope<T>>,
    readonly unknown[]
  >
>

interface UsePagedInfiniteQueryArgs<T> {
  queryKey: QueryKey
  /** Gọi service cho một trang — `pageNumber` tính từ 1. */
  fetchPage: (pageNumber: number, pageSize: number) => Promise<PagedEnvelope<T>>
  pageSize: number
  staleTime?: number
  options?: PagedInfiniteOptions<T>
}

/**
 * Cuộn vô hạn trên endpoint phân trang. BE không echo `pageNumber` trong
 * envelope nên số trang suy từ `TotalItem` của trang cuối chia `pageSize` đã
 * gửi; đủ trang thì trả `null` để TanStack ngừng tải.
 */
export function usePagedInfiniteQuery<T>({
  queryKey,
  fetchPage,
  pageSize,
  staleTime,
  options,
}: UsePagedInfiniteQueryArgs<T>): UseInfiniteQueryResult<
  InfiniteData<PagedEnvelope<T>>,
  Error
> {
  return useInfiniteQuery({
    queryKey,
    initialPageParam: 1,
    queryFn: ({ pageParam }) => fetchPage(pageParam as number, pageSize),
    getNextPageParam: (lastPage: PagedEnvelope<T>, allPages) => {
      const totalPages = Math.ceil(lastPage.TotalItem / pageSize)
      return allPages.length < totalPages ? allPages.length + 1 : null
    },
    staleTime,
    ...options,
  }) as UseInfiniteQueryResult<InfiniteData<PagedEnvelope<T>>, Error>
}

// ─── Danh sách cuộn vô hạn đứng riêng ────────────────────────────────────────

const NO_ITEMS: never[] = []

/** Danh sách đã nối các trang, đủ cho `InfiniteScroller` và nhánh lỗi/rỗng. */
export interface PagedInfiniteList<T> {
  items: T[]
  totalItem: number
  isLoading: boolean
  isFetching: boolean
  isFetchingNextPage: boolean
  isFetchNextPageError: boolean
  hasNextPage: boolean
  fetchNextPage: () => void
  /**
   * Lỗi chặn màn — chỉ khi chưa có trang nào; refetch nền hỏng mà đã có danh
   * sách thì giữ danh sách.
   */
  error: Error | null
  refetch: () => void
}

/**
 * `usePagedInfiniteQuery` + nối các trang thành một mảng (giữ identity khi dữ
 * liệu không đổi) — cho sheet chọn người, danh sách thành viên.
 */
export function usePagedInfiniteList<T>(
  args: UsePagedInfiniteQueryArgs<T>
): PagedInfiniteList<T> {
  const query = usePagedInfiniteQuery<T>(args)

  const items = useMemo<T[]>(
    () => query.data?.pages.flatMap((page) => page.Data) ?? NO_ITEMS,
    [query.data]
  )

  return {
    items,
    totalItem: query.data?.pages.at(-1)?.TotalItem ?? 0,
    isLoading: query.isLoading,
    isFetching: query.isFetching,
    isFetchingNextPage: query.isFetchingNextPage,
    isFetchNextPageError: query.isFetchNextPageError,
    hasNextPage: Boolean(query.hasNextPage),
    fetchNextPage: () => void query.fetchNextPage(),
    error: query.data === undefined ? query.error : null,
    refetch: () => void query.refetch(),
  }
}
