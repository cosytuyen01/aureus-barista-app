/**
 * Kẹp URL `pageNumber` về trang cuối khi trang hiện tại trống dù còn dữ liệu ở
 * trang khác — xảy ra khi vừa xoá/điều chỉnh bản ghi ở trang cuối và danh sách
 * rút ngắn lại dưới `pageSize`. Không áp dụng cho mobile/infinite (cuộn tự
 * loại bỏ trang rỗng).
 *
 * Hợp đồng:
 *  - Chỉ ghi URL khi tải xong, còn dữ liệu, đang ở trang > 1.
 *  - Caller truyền setter đã lo merge filter khác (vd `setFilters` của `useSearchStates`).
 */

import { useEffect } from "react"

interface ListSnapshot {
  isLoading: boolean
  items: ReadonlyArray<unknown>
  totalItem: number
  pageCount: number
}

interface UseLastPageGuardOptions {
  isMobile: boolean
  list: ListSnapshot
  pageNumber: number
  setPageNumber: (next: number) => void
}

export function useLastPageGuard({
  isMobile,
  list,
  pageNumber,
  setPageNumber,
}: UseLastPageGuardOptions): void {
  useEffect(() => {
    if (
      !isMobile &&
      !list.isLoading &&
      list.items.length === 0 &&
      list.totalItem > 0 &&
      pageNumber > 1
    ) {
      setPageNumber(list.pageCount)
    }
  }, [
    isMobile,
    list.isLoading,
    list.items.length,
    list.totalItem,
    list.pageCount,
    pageNumber,
    setPageNumber,
  ])
}