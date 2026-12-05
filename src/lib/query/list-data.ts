/**
 * Dữ liệu màn danh sách hai chế độ: `paginated` (bảng desktop) và `infinite`
 * (cuộn vô hạn mobile). Hook của module gọi CẢ HAI query — `enabled` chặn nhánh
 * không dùng nên TanStack tự bỏ qua — rồi đưa kết quả vào adapter này để màn
 * nhận một hình dạng duy nhất, bất kể chế độ.
 *
 * Query key, `enabled`, tham số API vẫn nằm ở hook module; adapter chỉ đọc kết
 * quả nên không đổi request hay cache.
 */

import { useMemo } from "react"

export type ListMode = "paginated" | "infinite"

export interface ListPagination {
  pageNumber: number
  pageSize: number
}

export interface ListData<T> {
  items: T[]
  totalItem: number
  /** Luôn >= 1 — dùng cho `pageCount` của TanStack table ở chế độ paginated. */
  pageCount: number
  isLoading: boolean
  isFetching: boolean
  /**
   * Đang hiện kết quả của key trước (`keepPreviousData` toàn cục) trong lúc
   * tải key mới — `items` chưa phản ánh filter hiện tại.
   */
  isPlaceholderData: boolean
  isFetchingNextPage: boolean
  /** Trang kế (infinite) tải hỏng — `InfiniteScroller` báo lỗi kèm nút "Thử lại". */
  isFetchNextPageError: boolean
  hasNextPage: boolean
  fetchNextPage: () => void
  refetch: () => void
  /** Lỗi của query đang chạy — `null` khi chưa fetch hoặc không lỗi. */
  error: Error | null
}

/**
 * Phần trạng thái cuộn vô hạn mà màn danh sách truyền xuống bản mobile — lấy
 * thẳng từ `ListData` (`fetchNextPage` → `onFetchMore`).
 */
export interface InfiniteListViewProps {
  isLoading: boolean
  isFetchingNextPage: boolean
  /** Trang kế tải hỏng — `InfiniteScroller` báo lỗi kèm nút "Thử lại". */
  isFetchNextPageError: boolean
  hasNextPage: boolean
  onFetchMore: () => void
}

/** Envelope phân trang đã unwrap ở service (`{ data, totalItem }`). */
interface PaginatedQueryLike<T> {
  data: { data: T[]; totalItem: number } | undefined
  isLoading: boolean
  isFetching: boolean
  isPlaceholderData: boolean
  error: unknown
  refetch: () => unknown
}

/** `InfiniteData` của BE (`{ Data, TotalItem }` mỗi trang). */
interface InfiniteQueryLike<T> {
  data:
    | { pages: ReadonlyArray<{ Data?: T[] | null; TotalItem: number }> }
    | undefined
  isLoading: boolean
  isFetching: boolean
  isPlaceholderData: boolean
  isFetchingNextPage: boolean
  isFetchNextPageError: boolean
  hasNextPage: boolean
  error: unknown
  fetchNextPage: () => unknown
  refetch: () => unknown
}

interface UseListDataAdapterArgs<T> {
  mode: ListMode
  paginated: PaginatedQueryLike<T>
  infinite: InfiniteQueryLike<T>
  /** Cỡ trang để tính `pageCount`. */
  pageSize: number
  /** `false` khi phạm vi chưa sẵn — coi như đang tải. */
  isReady?: boolean
}

export function useListDataAdapter<T>({
  mode,
  paginated,
  infinite,
  pageSize,
  isReady = true,
}: UseListDataAdapterArgs<T>): ListData<T> {
  const items = useMemo<T[]>(() => {
    if (mode === "infinite") {
      return infinite.data?.pages.flatMap((page) => page.Data ?? []) ?? []
    }
    return paginated.data?.data ?? []
  }, [mode, infinite.data, paginated.data])

  const pageCountOf = (total: number) =>
    Math.max(1, Math.ceil(total / Math.max(pageSize, 1)))

  if (mode === "infinite") {
    const total = infinite.data?.pages.at(-1)?.TotalItem ?? 0
    return {
      items,
      totalItem: total,
      pageCount: pageCountOf(total),
      isLoading: !isReady || infinite.isLoading,
      isFetching: infinite.isFetching,
      isPlaceholderData: infinite.isPlaceholderData,
      isFetchingNextPage: infinite.isFetchingNextPage,
      isFetchNextPageError: infinite.isFetchNextPageError,
      // TanStack tính từ `getNextPageParam` trả `null` hay không.
      hasNextPage: Boolean(infinite.hasNextPage),
      fetchNextPage: () => void infinite.fetchNextPage(),
      refetch: () => void infinite.refetch(),
      error: (infinite.error as Error | null) ?? null,
    }
  }

  const totalItem = paginated.data?.totalItem ?? 0
  return {
    items,
    totalItem,
    pageCount: pageCountOf(totalItem),
    isLoading: !isReady || paginated.isLoading,
    isFetching: paginated.isFetching,
    isPlaceholderData: paginated.isPlaceholderData,
    isFetchingNextPage: false,
    isFetchNextPageError: false,
    hasNextPage: false,
    fetchNextPage: () => {},
    refetch: () => void paginated.refetch(),
    error: (paginated.error as Error | null) ?? null,
  }
}
