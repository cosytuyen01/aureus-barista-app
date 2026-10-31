"use client"

/**
 * Bảng Người dùng — bản desktop, chế độ paginated (phân trang + sort phía
 * server). Toolbar ở `actions` của shell,
 * mọi thay đổi filter đẩy lên screen qua `onFiltersChange`.
 */

import { useCallback } from "react"

import { ButtonAdd, RefreshButton } from "@/components/general"
import { AppContentShell } from "@/components/layout/app-content-shell"
import {
  AppToolBar,
  AppToolBarActions,
  AppToolBarFilters,
} from "@/components/layout/app-toolbar"
import { FilteredEmptyState } from "@/components/data-display"
import SearchInput from "@/components/data-entry/search-input"
import { DataTable } from "@/components/data-table/data-table"
import { useT } from "@/lib/i18n"

import { useUsersTable } from "../hooks/use-users-table"
import type {
  UserSortField,
  UserSortOrder,
  UsersFilterPatch,
} from "../schemas/users-filter-schema"
import { useUsersContext } from "../stores/users-store"
import type { User } from "../types/user"

interface UsersListDesktopProps {
  items: User[]
  isLoading: boolean
  isFetching: boolean
  onRefetch: () => void
  /** Luôn >= 1. */
  pageCount: number
  /** Trang hiện tại 0-based. */
  pageIndex: number
  pageSize: number
  keyword: string
  sortBy: UserSortField
  sortOrder: UserSortOrder
  onFiltersChange: (patch: UsersFilterPatch) => void
  /** Có khi đang lọc — rỗng thì hiện `FilteredEmptyState` kèm nút xoá lọc. */
  onClearFilters?: () => void
}

export function UsersListDesktop({
  items,
  isLoading,
  isFetching,
  onRefetch,
  pageCount,
  pageIndex,
  pageSize,
  keyword,
  sortBy,
  sortOrder,
  onFiltersChange,
  onClearFilters,
}: UsersListDesktopProps) {
  const { dict } = useT()
  const d = dict.users
  const openModal = useUsersContext((s) => s.openModal)

  const handleKeywordChange = useCallback(
    (next: string) => onFiltersChange({ keyword: next }),
    [onFiltersChange]
  )

  const table = useUsersTable({
    data: items,
    isLoading: isLoading || isFetching,
    pageCount,
    pageIndex,
    pageSize,
    sortBy,
    sortOrder,
    // Bảng dùng `pageIndex` 0-based, URL dùng `pageNumber` 1-based.
    onPaginationChange: (next) =>
      onFiltersChange({
        pageNumber: next.pageIndex + 1,
        pageSize: next.pageSize,
      }),
    onSortChange: onFiltersChange,
  })

  // Toolbar ở `actions` của shell (cùng hàng tiêu đề). KHÔNG truyền qua
  // `DataTable topToolbar`: `useUsersTable` tắt `enableTopToolbar` nên
  // `DataTable` sẽ bỏ qua cả thanh (mất tìm kiếm + Thêm).
  return (
    <AppContentShell title={d.title} isTableShell>
      <DataTable
        table={table}
        emptyState={
          onClearFilters && (
            <FilteredEmptyState onClearFilters={onClearFilters} />
          )
        }
        className="h-full"
        topToolbar={
          <AppToolBar>
            <AppToolBarFilters>
              <SearchInput
                value={keyword}
                onChange={handleKeywordChange}
                placeholder={d.search.placeholder}
                className="w-80"
              />
            </AppToolBarFilters>
            <AppToolBarActions>
              <RefreshButton
                loading={isLoading}
                fetching={isFetching}
                onClick={onRefetch}
              />
              <ButtonAdd
                disabled={isLoading}
                onClick={() => openModal("CREATE")}
              >
                {d.actions.add}
              </ButtonAdd>
            </AppToolBarActions>
          </AppToolBar>
        }
      />
    </AppContentShell>
  )
}
