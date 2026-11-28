import { useCallback, useMemo } from "react"
import type {
  ColumnPinningState,
  RowData,
  SortingState,
  Updater,
  VisibilityState,
} from "@tanstack/react-table"

import type { BaseTableSettings } from "@/components/table/settings"
import type {
  TableColumnSpec,
  TableSettingsKitOf,
} from "@/lib/table/table-settings-kit"
import type { TableCoreOptions } from "@/types/table"

import { useTableCore, type TableCoreInstance } from "./use-table-core"

// ─── Kiểu dùng chung ─────────────────────────────────────────────────────────

export type ServerSortOrder = "asc" | "desc"

/** Sort phía server — `sortBy` là tên field API, `""` = không sort. */
export interface ServerTableSort {
  sortBy: string
  sortOrder: ServerSortOrder
}

/** Trang hiện tại (0-based) và cỡ trang — URL dùng `pageNumber` 1-based. */
export interface ServerTablePagination {
  pageIndex: number
  pageSize: number
}

/** Ba callback kéo / ghim / ẩn cột ghi vào prefs (`useKitTableSettings`). */
export interface TableColumnHandlers {
  onColumnSizingChange: (updater: Updater<Record<string, number>>) => void
  onColumnPinningChange: (updater: Updater<ColumnPinningState>) => void
  onColumnVisibilityChange: (updater: Updater<VisibilityState>) => void
}

/**
 * Phần state và callback màn danh sách truyền xuống mọi bảng phân trang /
 * sort phía server. Hook bảng của module nhận nguyên bộ này rồi chỉ thêm cột
 * và thao tác trên dòng.
 */
export interface ServerTableProps<TData> {
  data: TData[]
  settings: BaseTableSettings
  isLoading: boolean
  pageIndex: number
  pageSize: number
  /** Tổng số trang — `Math.ceil(totalItem / pageSize)`; `0` khi chưa tải. */
  pageCount: number
  /** Tổng số dòng phía server — để thanh phân trang ghi đúng "x–y / tổng". */
  rowCount?: number
  onPaginationChange: (next: ServerTablePagination) => void
  sortBy: string
  sortOrder: ServerSortOrder
  onSortingChange: (next: ServerTableSort) => void
  columnHandlers: TableColumnHandlers
  /** Bấm dòng — không truyền thì dòng không bấm được. */
  onRowClick?: (row: TData) => void
  /** Dòng đang mở chi tiết — được tô sáng. */
  activeRowId?: string | null
}

interface UseServerTableArgs<
  TData extends RowData,
  S extends TableColumnSpec,
> extends ServerTableProps<TData> {
  columns: TableCoreOptions<TData>["columns"]
  /** Kit của bảng — map cột ↔ field sort của API và settings ↔ state cột. */
  kit: TableSettingsKitOf<S>
  getRowId: (row: TData) => string
  /** Ghi đè tuỳ chọn `useTableCore` riêng cho bảng này (row actions…). */
  overrides?: Partial<TableCoreOptions<TData>>
}

// ─── Hook ────────────────────────────────────────────────────────────────────

/**
 * Bảng danh sách phân trang + sort phía server dựng trên `useTableCore`.
 *
 * - Sort: một cột một lúc, suy từ `sortBy` trên URL qua kit; `sortBy` lạ (gõ
 *   tay vào URL) không khớp cột nào thì không cột nào hiện mũi tên.
 * - Phân trang: `manualPagination` cần `pageCount` (và `rowCount` cho nhãn
 *   tổng), thiếu thì TanStack suy từ số dòng của trang hiện tại.
 * - Thứ tự / ẩn / ghim / độ rộng cột lấy từ prefs của bảng.
 */
export function useServerTable<
  TData extends RowData,
  S extends TableColumnSpec,
>({
  data,
  columns,
  kit,
  settings,
  isLoading,
  pageIndex,
  pageSize,
  pageCount,
  rowCount,
  onPaginationChange,
  sortBy,
  sortOrder,
  onSortingChange,
  columnHandlers,
  onRowClick,
  activeRowId,
  getRowId,
  overrides,
}: UseServerTableArgs<TData, S>): TableCoreInstance<TData> {
  const sorting = useMemo<SortingState>(() => {
    const columnId = sortBy ? kit.sortColumnOf(sortBy) : undefined
    return columnId ? [{ id: columnId, desc: sortOrder === "desc" }] : []
  }, [kit, sortBy, sortOrder])

  const handleSortingChange = useCallback(
    (updater: Updater<SortingState>) => {
      const next = typeof updater === "function" ? updater(sorting) : updater
      const first = next[0]
      if (!first) {
        onSortingChange({ sortBy: "", sortOrder: "desc" })
        return
      }
      const field = kit.sortFields[first.id as S["id"]]
      if (!field) return
      onSortingChange({ sortBy: field, sortOrder: first.desc ? "desc" : "asc" })
    },
    [kit, sorting, onSortingChange]
  )

  const columnOrder = useMemo(() => kit.order(settings), [kit, settings])
  const columnVisibility = useMemo(
    () => kit.visibility(settings),
    [kit, settings]
  )
  const columnPinning = useMemo(() => kit.pinning(settings), [kit, settings])
  const columnSizing = useMemo(() => kit.sizing(settings), [kit, settings])

  return useTableCore<TData>({
    data,
    columns,
    getRowId,
    isLoading,
    pageCount,
    rowCount,
    state: {
      pagination: { pageIndex, pageSize },
      sorting,
      columnOrder,
      columnVisibility,
      columnPinning,
      columnSizing,
    },
    onPaginationChange: (updater) => {
      const next =
        typeof updater === "function"
          ? updater({ pageIndex, pageSize })
          : updater
      onPaginationChange({ pageIndex: next.pageIndex, pageSize: next.pageSize })
    },
    onSortingChange: handleSortingChange,
    manualPagination: true,
    manualSorting: true,
    enableMultiSort: false,
    ...columnHandlers,
    onRowClick: onRowClick ? ({ row }) => onRowClick(row.original) : undefined,
    activeRowId: activeRowId ?? undefined,
    enableTopToolbar: true,
    enableBottomToolbar: true,
    enablePagination: true,
    enableSummaryFooter: settings.showSummaryFooter,
    enableStickyHeader: true,
    enableColumnBorders: true,
    enableColumnResizing: true,
    enableHiding: true,
    enableRowNumbers: true,
    ...overrides,
  })
}
