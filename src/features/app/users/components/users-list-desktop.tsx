/**
 * Bảng Người dùng — bản desktop, chế độ paginated (phân trang + sort phía
 * server) qua `useUsersTable` (`useServerTable` + kit cố định). Toolbar ở `actions` của shell,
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
import { useUsersTable } from "../hooks/use-users-table"
import {
  USER_SORT_FIELDS,
  type UserSortField,
  type UserSortOrder,
  type UsersFilterPatch,
} from "../schemas/users-filter-schema"
import { useUsersContext } from "../stores/users-store"
import type { User } from "../types/user"
import { m } from "@/lib/i18n/messages";

const isUserSortField = (value: string): value is UserSortField =>
  (USER_SORT_FIELDS as readonly string[]).includes(value)

interface UsersListDesktopProps {
  items: User[]
  /** Tổng số người dùng phía server (envelope `TotalItem`). */
  totalItem: number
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
  totalItem,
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
  const openModal = useUsersContext((s) => s.openModal)

  const handleKeywordChange = useCallback(
    (next: string) => onFiltersChange({ keyword: next }),
    [onFiltersChange]
  )

  const table = useUsersTable({
    data: items,
    isLoading: isLoading || isFetching,
    pageCount,
    rowCount: totalItem,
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
    // Bỏ sort (`sortBy: ""`) hay field lạ → về mặc định `CreatedAt desc`, vì
    // URL của màn chỉ nhận ba field BE sort được.
    onSortingChange: (next) =>
      onFiltersChange(
        isUserSortField(next.sortBy)
          ? { sortBy: next.sortBy, sortOrder: next.sortOrder }
          : { sortBy: "CreatedAt", sortOrder: "desc" }
      ),
  })

  return (
    <AppContentShell title={m["users.title"]()} isTableShell>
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
                placeholder={m["users.search.placeholder"]()}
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
                {m["users.actions.add"]()}
              </ButtonAdd>
            </AppToolBarActions>
          </AppToolBar>
        }
      />
    </AppContentShell>
  )
}
