"use client"

/**
 * Phân biệt hai kiểu rỗng của màn danh sách có bộ lọc trên URL:
 *
 * - Rỗng thật (`isEmpty`) — phạm vi hiện tại chưa có bản ghi nào. Screen thay
 *   cả màn bằng empty state kèm CTA thêm mới.
 * - Rỗng do lọc — vẫn render list/bảng (giữ toolbar để sửa từ khoá), list tự
 *   hiện `<FilteredEmptyState onClearFilters={clearFilters} />`.
 *
 * `isPlaceholderData` thay cho `!isFetching`: vừa xoá lọc thì `keepPreviousData`
 * (mặc định toàn app) còn giữ kết quả rỗng của lần lọc trước — chưa được kết
 * luận rỗng thật. Còn `!isFetching` thì làm màn rỗng thật chớp sang list mỗi
 * lần refetch (focus lại tab).
 */

import { useCallback } from "react"

export interface ListEmptySource {
  isLoading: boolean
  isPlaceholderData: boolean
  totalItem: number
}

interface UseListEmptyStateOptions<TCleared extends object> {
  list: ListEmptySource
  /**
   * Giá trị "không lọc" của từng filter — vừa quy định key nào tính là bộ lọc
   * (không gồm trang/sort), vừa là patch khi bấm "Xoá bộ lọc". Khai hằng ở
   * module để identity ổn định.
   */
  clearedFilters: TCleared
  filters: { [K in keyof TCleared]: unknown }
  /** Cửa ghi filter của screen — tự về trang 1. */
  onFiltersChange: (patch: TCleared) => void
}

export interface ListEmptyState {
  /** Tải xong, không lọc, phạm vi không có bản ghi nào. */
  isEmpty: boolean
  hasActiveFilters: boolean
  /** `undefined` khi không có gì để xoá — truyền thẳng làm `onClearFilters`. */
  clearFilters: (() => void) | undefined
}

export function useListEmptyState<TCleared extends object>({
  list,
  clearedFilters,
  filters,
  onFiltersChange,
}: UseListEmptyStateOptions<TCleared>): ListEmptyState {
  const hasActiveFilters = (
    Object.keys(clearedFilters) as (keyof TCleared)[]
  ).some((key) => filters[key] !== clearedFilters[key])

  const clearFilters = useCallback(
    () => onFiltersChange(clearedFilters),
    [onFiltersChange, clearedFilters]
  )

  return {
    isEmpty:
      !list.isLoading &&
      !list.isPlaceholderData &&
      list.totalItem === 0 &&
      !hasActiveFilters,
    hasActiveFilters,
    clearFilters: hasActiveFilters ? clearFilters : undefined,
  }
}
