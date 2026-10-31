"use client"

/**
 * Rỗng do bộ lọc — khác "chưa có dữ liệu": không mời thêm mới mà mời gỡ lọc.
 *
 * Render bên trong vùng bảng/danh sách (`DataTable emptyState`,
 * `InfiniteScroller emptyState`), không thay cả màn: toolbar lọc phải còn để
 * người dùng sửa từ khoá hay đổi bộ lọc. Cặp với `useListEmptyState` — hook đó
 * trả `clearFilters` khi đang có lọc.
 */

import { FilterX } from "lucide-react"

import { ButtonApp } from "@/components/general/app-button"
import { useT } from "@/lib/i18n"

import { EmptyState } from "./empty-state"

interface FilteredEmptyStateProps {
  /** Bỏ trống thì không có nút — vd bộ lọc không gỡ được từ màn này. */
  onClearFilters?: () => void
  /** Mặc định `common.filteredEmpty.*` — chỉ override khi cần nói rõ thực thể. */
  title?: string
  description?: string
  surface?: "plain" | "dashed"
  className?: string
}

export function FilteredEmptyState({
  onClearFilters,
  title,
  description,
  surface,
  className,
}: FilteredEmptyStateProps) {
  const { dict } = useT()

  return (
    <EmptyState
      variant="search"
      title={title ?? dict.common.filteredEmpty.title}
      description={description ?? dict.common.filteredEmpty.description}
      action={
        onClearFilters ? (
          <ButtonApp
            type="button"
            variant="outline"
            icon={FilterX}
            onClick={onClearFilters}
          >
            {dict.common.clearFilters}
          </ButtonApp>
        ) : null
      }
      surface={surface}
      className={className}
    />
  )
}
