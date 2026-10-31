"use client"

import type { RowData } from "@tanstack/react-table"
import * as React from "react"

import { DataTableBody } from "@/components/data-table/body/data-table-body"
import { DataTableFooter } from "@/components/data-table/footer/data-table-footer"
import { DataTableHead } from "@/components/data-table/head/data-table-head"
import { TableProgressBar } from "@/components/table/table-progress-bar"
import { Table } from "@/components/ui/table"
import type { TableCoreInstance } from "@/hooks/table/use-table-core"
import {
  appDataTableFontStyle,
  appDataTableRootClass,
} from "@/lib/table/admin-grid-surface"
import { resolveColumnAlignments } from "@/lib/table/style-utils"
import { cn } from "@/lib/utils"
import { resolveSlotProp } from "@/types/table"
import { useColumnSizeVars } from "../hooks/use-column-size-vars"
import { useInfiniteScroll } from "../hooks/use-infinite-scroll"
import { useTableRowVirtualizer } from "../hooks/use-row-virtualizer"

interface DataTableContainerProps<TData extends RowData> {
  table: TableCoreInstance<TData>
  emptyState?: React.ReactNode
}

/** Scroll box that owns sticky positioning — the analog of MRT_TableContainer. */
export function DataTableContainer<TData extends RowData>({
  table,
  emptyState,
}: DataTableContainerProps<TData>) {
  const { showProgressBars } = table.getState()
  const containerProps = resolveSlotProp(table.options.slotProps?.container, {
    table,
  })

  // Ghim cột tính `left`/`right` từ `column.getSize()`, nên chỉ khớp khi trình
  // duyệt dùng đúng width đó — tức phải `table-layout: fixed` + width tổng.
  //
  // Chỉ bật khi thật cần: fixed layout ép mọi cột về size khai báo (mặc định
  // 150px), làm mất tỉ lệ tự nhiên. Ghim đúng một cột ở mép thì offset luôn
  // bằng 0 nên không cần; từ cột thứ hai trở đi offset mới cộng dồn.
  const pinning = table.getState().columnPinning
  const hasExplicitSizing =
    table.options.enableColumnResizing === true ||
    (pinning.left?.length ?? 0) > 1 ||
    (pinning.right?.length ?? 0) > 1

  const containerRef = React.useRef<HTMLDivElement>(null)

  // `table-layout: fixed` khoá bảng ở đúng tổng size khai báo, nên khi tổng đó
  // hụt so với khung (màn rộng, ẩn bớt cột, bật toàn màn hình) sẽ lòi ra mảng
  // trắng bên phải. Đo khung để `computeColumnSizeVars` giãn cột cho vừa.
  // Chỉ đo khi đang ở chế độ fixed — layout tự nhiên vốn đã `w-full`.
  const [availableWidth, setAvailableWidth] = React.useState(0)
  React.useLayoutEffect(() => {
    if (!hasExplicitSizing) {
      setAvailableWidth(0)
      return
    }

    const scroller = containerRef.current?.querySelector<HTMLElement>(
      '[data-slot="table-container"]'
    )
    if (!scroller) return

    const observer = new ResizeObserver(([entry]) => {
      // `contentRect` đã trừ thanh cuộn dọc — dùng `offsetWidth` sẽ giãn dư ra
      // đúng bằng bề rộng thanh cuộn và sinh thêm cuộn ngang thừa.
      if (entry) setAvailableWidth(entry.contentRect.width)
    })
    observer.observe(scroller)
    return () => observer.disconnect()
  }, [hasExplicitSizing])

  // Gán MỘT LẦN lên container — mỗi cell tham chiếu qua calc(var(...)) nên
  // trình duyệt tự cascade width khi resize, không cần React patch từng cell.
  // Xem chú thích trong useColumnSizeVars để biết lý do.
  const columnSizeVars = useColumnSizeVars(table, availableWidth)

  // Hàng "thêm dòng" dính (`enableStickyAppendRow`) phải đứng ngay dưới
  // `<thead>` đang dính — `top` của nó cần chiều cao header thật (đổi theo
  // density, header nhiều dòng), nên đo rồi đưa vào biến CSS. Header không
  // dính thì hàng dính ở mép trên (0).
  const stickyAppendRow =
    table.options.enableStickyAppendRow && table.options.renderAppendRow != null
  const stickyHeader = table.options.enableStickyHeader
  const [headHeight, setHeadHeight] = React.useState(0)
  React.useLayoutEffect(() => {
    if (!stickyAppendRow || !stickyHeader) return

    const head = containerRef.current?.querySelector<HTMLElement>(
      '[data-slot="table-header"]'
    )
    if (!head) return

    const observer = new ResizeObserver(() =>
      setHeadHeight(head.getBoundingClientRect().height)
    )
    observer.observe(head)
    return () => observer.disconnect()
  }, [stickyAppendRow, stickyHeader])
  const appendRowVars = stickyAppendRow
    ? ({
        "--data-table-head-height": `${stickyHeader ? headHeight : 0}px`,
      } as React.CSSProperties)
    : null
  useInfiniteScroll({
    containerRef,
    enabled: table.options.enableInfiniteScroll,
    hasNextPage: table.options.hasNextPage,
    isFetchingNextPage: table.options.isFetchingNextPage,
    onFetchMore: table.options.onFetchMore,
    threshold: table.options.infiniteScrollThreshold,
    rowCount: table.getRowModel().rows.length,
  })
  const rowVirtualizer = useTableRowVirtualizer({
    table,
    containerRef,
    enabled: table.options.enableRowVirtualization,
  })

  // Quy ước căn lề body/footer (số → phải, còn lại → trái, meta.align khai
  // tay thắng; header luôn căn giữa nên không cần map) — tính MỘT lần cho cả
  // hai. Deps là identity của row model và danh sách cột hiển thị: đổi
  // data/sort/filter/page mới tính lại; kéo resize cột KHÔNG làm map đổi
  // identity nên memo của DataTableRow nguyên vẹn.
  const visibleColumns = table.getVisibleLeafColumns()
  const rows = table.getRowModel().rows
  const columnAlignments = React.useMemo(
    () => resolveColumnAlignments(visibleColumns, rows),
    [visibleColumns, rows]
  )

  return (
    <div
      data-slot="data-table-container"
      ref={containerRef}
      {...containerProps}
      style={{
        ...appDataTableFontStyle,
        ...columnSizeVars,
        ...appendRowVars,
        ...containerProps?.style,
      }}
      className={cn(
        // `min-h-0 flex-1` makes this the scroll region inside the paper's flex
        // column; without it the container grows to content height and the page
        // scrolls instead, which breaks sticky headers and infinite scroll.
        // Paper class (border/rounded/overflow-hidden) nằm ở wrapper trong
        // `data-table.tsx` để bottom toolbar cũng nằm trong thẻ.
        "relative flex min-h-0 w-full flex-1 flex-col overflow-hidden rounded-md bg-[var(--grid-bg-paper)] shadow-sm ring-1 ring-foreground/10",
        // `table_old.tsx` (phiên bản shadcn gốc, không tuỳ biến) chỉ đặt
        // `relative w-full overflow-x-auto` trên div[data-slot=table-container]
        // và không forward className vào đó — bù lại đúng phần `table.tsx` (bản
        // đã tuỳ biến) thêm cho div này, để đổi sang primitive gốc mà không
        // chỉnh `ui/table_old.tsx` hay `ui/table.tsx`.
        "[&_[data-slot=table-container]]:h-full [&_[data-slot=table-container]]:max-h-full [&_[data-slot=table-container]]:max-w-full [&_[data-slot=table-container]]:overflow-auto",
        containerProps?.className
      )}
    >
      <TableProgressBar visible={showProgressBars} />
      <Table
        className={appDataTableRootClass}
        style={{
          ...appDataTableFontStyle,
          ...(hasExplicitSizing
            ? {
                tableLayout: "fixed" as const,
                width: "calc(var(--table-total-size) * 1px)",
              }
            : null),
        }}
      >
        <DataTableHead table={table} />
        <DataTableBody
          table={table}
          rowVirtualizer={rowVirtualizer}
          columnAlignments={columnAlignments}
          emptyState={emptyState}
        />
        <DataTableFooter table={table} columnAlignments={columnAlignments} />
      </Table>
    </div>
  )
}
