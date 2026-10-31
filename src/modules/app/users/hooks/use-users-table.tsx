"use client"

import { useMemo } from "react"
import type { SortingState, Updater } from "@tanstack/react-table"

import {
  useTableCore,
  type TableCoreInstance,
} from "@/hooks/table/use-table-core"

import type { User } from "../types/user"
import type {
  UserSortField,
  UserSortOrder,
} from "../schemas/users-filter-schema"
import { useUserColumns } from "../lib/user-columns"

export const USER_SORT_FIELD_TO_COLUMN: Record<UserSortField, string> = {
  CreatedAt: "CreatedAt",
  FullName: "fullName",
  Username: "username",
}

interface UseUsersTableArgs {
  data: User[]
  isLoading: boolean
  pageCount: number
  pageIndex: number
  pageSize: number
  sortBy: UserSortField
  sortOrder: UserSortOrder
  onPaginationChange: (next: { pageIndex: number; pageSize: number }) => void
  onSortChange: (next: {
    sortBy: UserSortField
    sortOrder: UserSortOrder
  }) => void
}

export type UsersTable = TableCoreInstance<User>

/**
 * Bảng Users desktop — manualPagination + manualSorting (server-side). Không
 * TableSettings theo yêu cầu user.
 */
export function useUsersTable({
  data,
  isLoading,
  pageCount,
  pageIndex,
  pageSize,
  sortBy,
  sortOrder,
  onPaginationChange,
  onSortChange,
}: UseUsersTableArgs): UsersTable {
  const columns = useUserColumns()

  const sortColumnId = USER_SORT_FIELD_TO_COLUMN[sortBy]

  const sorting = useMemo<SortingState>(
    () => [{ id: sortColumnId, desc: sortOrder === "desc" }],
    [sortColumnId, sortOrder]
  )

  const handleSortingChange = (updater: Updater<SortingState>) => {
    const next = typeof updater === "function" ? updater(sorting) : updater
    const first = next[0]
    if (!first) {
      onSortChange({ sortBy: "CreatedAt", sortOrder: "desc" })
      return
    }
    const field = (
      Object.entries(USER_SORT_FIELD_TO_COLUMN) as Array<
        [UserSortField, string]
      >
    ).find(([, colId]) => colId === first.id)?.[0]
    if (!field) {
      onSortChange({ sortBy: "CreatedAt", sortOrder: "desc" })
      return
    }
    onSortChange({ sortBy: field, sortOrder: first.desc ? "desc" : "asc" })
  }

  return useTableCore<User>({
    data,
    columns,
    isLoading,
    pageCount,
    state: {
      pagination: { pageIndex, pageSize },
      sorting,
    },
    onPaginationChange: (updater) => {
      const next =
        typeof updater === "function"
          ? updater({ pageIndex, pageSize })
          : updater
      onPaginationChange({
        pageIndex: next.pageIndex,
        pageSize: next.pageSize,
      })
    },
    onSortingChange: handleSortingChange,
    manualPagination: true,
    manualSorting: true,
    enableTopToolbar: true,
    enableBottomToolbar: true,
    enablePagination: true,
    enableStickyHeader: true,
    enableColumnBorders: true,
    enableRowNumbers: true,
    enableRowActions: false,
    enableRowSelection: false,
    enableTableSettings: false,
    enableDensityToggle: false,
    enableFullScreenToggle: false,
    enableColumnVisibilityToggle: false,
    enableColumnFilterToggle: false,
    enableHiding: false,
    enableColumnResizing: false,
    getRowId: (row) => row.Id,
  })
}
