"use client"

import type { Row, RowData } from "@tanstack/react-table"
import type { Virtualizer } from "@tanstack/react-virtual"
import type { CSSProperties, ReactNode } from "react"

import { Skeleton } from "@/components/ui/skeleton"
import { TableBody, TableCell, TableRow } from "@/components/ui/table"
import type { TableCoreInstance } from "@/hooks/table/use-table-core"
import { getColumnPinningStyle } from "@/lib/table/column-utils"
import { getDensityCellClass } from "@/lib/table/style-utils"
import { cn } from "@/lib/utils"
import { type ColumnAlign, resolveSlotProp } from "@/types/table"

import NoDataIcon from "../assets/no-data.svg"
import { DataTableRow } from "./data-table-row"

interface DataTableBodyProps<TData extends RowData> {
  table: TableCoreInstance<TData>
  /** Có giá trị khi `enableRowVirtualization` — xem use-row-virtualizer.ts. */
  rowVirtualizer?: Virtualizer<HTMLElement, Element> | null
  /** Map căn lề đã resolve (số → phải...) — container tính, xem style-utils. */
  columnAlignments: ReadonlyMap<string, ColumnAlign>
  /** Xem `DataTable.emptyState`. */
  emptyState?: ReactNode
}

/**
 * Một hàng giả, dùng đúng cột (thứ tự, ghim, độ rộng) của bảng thật nhưng
 * thay nội dung ô bằng thanh `Skeleton` — để cột không "nhảy" khi dữ liệu
 * thật load xong và thay chỗ.
 */
function DataTableSkeletonRow<TData extends RowData>({
  table,
  enableColumnBorders,
}: {
  table: TableCoreInstance<TData>
  enableColumnBorders: boolean
}) {
  const { density } = table.getState()
  const columns = table.getVisibleLeafColumns()

  return (
    <TableRow className="hover:bg-transparent">
      {columns.map((column, index) => (
        <TableCell
          key={column.id}
          style={{
            ...getColumnPinningStyle({ column, withBorder: true }),
            width: `calc(var(--col-${column.id}-size) * 1px)`,
          }}
          className={cn(
            getDensityCellClass(density),
            enableColumnBorders &&
              index < columns.length - 1 &&
              !column.getIsPinned() &&
              "border-e"
          )}
        >
          {/* Độ rộng xen kẽ (60/75/45%) để dãy thanh trông tự nhiên, không
              đều tăm tắp như một khối duy nhất lặp lại. */}
          <Skeleton
            className={cn(
              "h-4",
              index % 3 === 0 ? "w-3/5" : index % 3 === 1 ? "w-3/4" : "w-9/20"
            )}
          />
        </TableCell>
      ))}
    </TableRow>
  )
}

const STICKY_APPEND_CELL_STYLE: CSSProperties = {
  position: "sticky",
  top: "var(--data-table-head-height, 0px)",
}

/**
 * Hàng "thêm dòng" ở đầu `<tbody>` (xem `renderAppendRow` ở
 * `TableCoreOptions`). Một ô duy nhất trải hết bề rộng: nội dung không phải
 * dữ liệu cột nên chia theo cột chỉ khiến nút bị cắt khi cuộn ngang.
 *
 * `sticky` (`enableStickyAppendRow`): ô dính ngay dưới header — `top` lấy
 * `--data-table-head-height` do container đo. `position`/`top` đặt INLINE như
 * ô ghim cột: `globals.css` ép `td:first-of-type` về `relative` (cho vạch
 * `::before`) với độ ưu tiên cao hơn class `.sticky`. `z-[4]`: trên ô ghim của dòng
 * dữ liệu (2/3, xem `getColumnPinningStyle`), dưới `<thead>` (10). Nền đặc để
 * dòng cuộn qua không lộ ra; viền dưới vẽ bằng shadow vì với `border-collapse`
 * viền thuộc về bảng, không dính theo ô. Nội dung dính mép trái để nút không
 * trôi mất khi cuộn ngang.
 */
function DataTableAppendRow({
  colSpan,
  sticky,
  children,
}: {
  colSpan: number
  sticky: boolean
  children: ReactNode
}) {
  return (
    <TableRow
      data-slot="data-table-append-row"
      className="hover:bg-transparent"
    >
      <TableCell
        colSpan={colSpan}
        style={sticky ? STICKY_APPEND_CELL_STYLE : undefined}
        className={cn(
          "p-0",
          sticky &&
            "z-[4] bg-[var(--grid-bg-paper)] shadow-[inset_0_-1px_0_var(--border)]"
        )}
      >
        {sticky ? (
          <div className="sticky left-0 w-fit">{children}</div>
        ) : (
          children
        )}
      </TableCell>
    </TableRow>
  )
}

/**
 * Hàng đệm giữ chỗ cho phần chưa render khi virtualize. Dùng thẻ thô (không
 * qua TableRow/TableCell) để tránh mọi chrome (border, hover, padding) làm
 * sai lệch chiều cao — spacer phải cao ĐÚNG bằng phần bị cắt.
 */
function VirtualSpacerRow({
  height,
  colSpan,
}: {
  height: number
  colSpan: number
}) {
  if (height <= 0) return null
  return (
    <tr aria-hidden="true">
      <td
        colSpan={colSpan}
        style={{ height, padding: 0, border: 0, lineHeight: 0 }}
      />
    </tr>
  )
}

export function DataTableBody<TData extends RowData>({
  table,
  rowVirtualizer,
  columnAlignments,
  emptyState,
}: DataTableBodyProps<TData>) {
  const {
    density = "compact",
    columnVisibility,
    columnPinning,
    columnOrder,
    showSkeletons,
  } = table.getState()
  const {
    activeRowId,
    getRowActiveKey,
    enableColumnBorders = true,
    localization,
    renderEmptyRowsFallback,
    renderAppendRow,
    enableStickyAppendRow = false,
    slotProps,
  } = table.options

  // So bằng chuỗi để `?selected=3` (string từ URL) khớp được với khoá số.
  const isRowActive = (row: Row<TData>) => {
    if (activeRowId == null) return false
    const key = getRowActiveKey ? getRowActiveKey(row) : row.id
    return key != null && String(key) === String(activeRowId)
  }

  const bodyProps = resolveSlotProp(slotProps?.body, { table })

  if (showSkeletons) {
    // Không có dữ liệu thật để đếm hàng — lấy pageSize làm số hàng giả, vừa
    // khít với những gì người dùng sắp thấy khi tải xong.
    const skeletonRowCount = table.getState().pagination.pageSize || 10

    return (
      <TableBody {...bodyProps}>
        {Array.from({ length: skeletonRowCount }, (_, index) => (
          <DataTableSkeletonRow
            // biome-ignore lint/suspicious/noArrayIndexKey: hàng giả tĩnh, không có id thật để dùng làm key.
            key={index}
            table={table}
            enableColumnBorders={enableColumnBorders}
          />
        ))}
      </TableBody>
    )
  }

  const rows = table.getRowModel().rows
  const colSpan = table.getVisibleLeafColumns().length
  const appendRow = renderAppendRow ? (
    <DataTableAppendRow colSpan={colSpan} sticky={enableStickyAppendRow}>
      {renderAppendRow({ table })}
    </DataTableAppendRow>
  ) : null

  if (rows.length === 0) {
    // Có hàng "thêm dòng" thì chính nó là lời mời hành động khi bảng rỗng — bỏ
    // empty state mặc định. Chỉ giữ `emptyState` caller truyền tường minh (vd
    // "không khớp bộ lọc"), vì câu đó nói điều hàng "+ thêm" không nói được.
    if (appendRow) {
      return (
        <TableBody {...bodyProps}>
          {emptyState && (
            <TableRow className="hover:bg-transparent">
              <TableCell colSpan={colSpan} className="h-28 text-center">
                {emptyState}
              </TableCell>
            </TableRow>
          )}
          {appendRow}
        </TableBody>
      )
    }

    return (
      <TableBody {...bodyProps}>
        <TableRow className="hover:bg-transparent">
          <TableCell colSpan={colSpan} className="h-40 text-center">
            {emptyState ?? renderEmptyRowsFallback?.({ table }) ?? (
              <div className="flex flex-col items-center justify-center gap-2 py-4">
                <NoDataIcon
                  role="img"
                  aria-label={localization.empty.noRecordsToDisplay}
                  className="h-32 w-auto object-contain select-none"
                />
                <span className="mt-2 text-sm text-muted-foreground">
                  {localization.empty.noRecordsToDisplay}
                </span>
              </div>
            )}
          </TableCell>
        </TableRow>
      </TableBody>
    )
  }

  const renderRow = (
    row: Row<TData>,
    stripeIndex: number,
    // Chỉ có ở nhánh virtualize — để virtualizer đo chiều cao thật của hàng
    // (hàng nhiều dòng cao hơn `estimateSize`, xem use-row-virtualizer.ts).
    virtualIndex?: number
  ) => (
    <DataTableRow
      key={row.id}
      table={table}
      row={row}
      measureRef={
        virtualIndex == null ? undefined : rowVirtualizer?.measureElement
      }
      virtualIndex={virtualIndex}
      rowProps={resolveSlotProp(slotProps?.bodyRow, { table, row })}
      slotProps={slotProps}
      density={density}
      columnVisibility={columnVisibility}
      columnPinning={columnPinning}
      columnOrder={columnOrder}
      enableColumnBorders={enableColumnBorders}
      columnAlignments={columnAlignments}
      stripeIndex={stripeIndex}
      // Chụp tại đây, ở mỗi lần render, để `DataTableRow` có giá trị cũ/mới
      // thật sự mà so. Gọi getter bên trong comparator là vô nghĩa — xem
      // chú thích đầu data-table-row.tsx.
      isSelected={row.getIsSelected()}
      isExpanded={row.getIsExpanded()}
      isActive={isRowActive(row)}
    />
  )

  // Virtualize: chỉ render cửa sổ viewport (+ overscan), hai đầu là spacer.
  if (rowVirtualizer) {
    const virtualItems = rowVirtualizer.getVirtualItems()
    const totalSize = rowVirtualizer.getTotalSize()
    const paddingTop = virtualItems.length > 0 ? virtualItems[0].start : 0
    const paddingBottom =
      virtualItems.length > 0
        ? totalSize - virtualItems[virtualItems.length - 1].end
        : 0

    return (
      <TableBody {...bodyProps}>
        {appendRow}
        <VirtualSpacerRow height={paddingTop} colSpan={colSpan} />
        {virtualItems.map((virtualRow) => {
          const row = rows[virtualRow.index]
          if (!row) return null
          return renderRow(row, virtualRow.index, virtualRow.index)
        })}
        <VirtualSpacerRow height={paddingBottom} colSpan={colSpan} />
      </TableBody>
    )
  }

  return (
    <TableBody {...bodyProps}>
      {appendRow}
      {rows.map((row, stripeIndex) => renderRow(row, stripeIndex))}
    </TableBody>
  )
}
