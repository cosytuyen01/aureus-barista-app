"use client";

/**
 * The data table renderer — the analog of MRT's `MRT_TablePaper`.
 *
 * Takes exactly one required prop: the table instance. Toolbars, renderers,
 * localization and slot props are all read off `table.options`, so composing a
 * screen never means threading a dozen loose props through this component.
 *
 *   <DataTable table={table} />
 */

import type { RowData } from "@tanstack/react-table";
import type * as React from "react";

import { DataTableContainer } from "@/components/data-table/table/data-table-container";
import { DataTableBottomToolbar } from "@/components/data-table/toolbar/data-table-bottom-toolbar";
import { DataTableTopToolbar } from "@/components/data-table/toolbar/data-table-top-toolbar";
import { TableProvider } from "@/components/table/table-provider";
import type { TableCoreInstance } from "@/hooks/table/use-table-core";
import { appDataTablePaperClass } from "@/lib/table/admin-grid-surface";
import { cn } from "@/lib/utils";
import { resolveSlotProp } from "@/types/table";

interface DataTableProps<TData extends RowData>
  extends React.ComponentProps<"div"> {
  table: TableCoreInstance<TData>;
  /**
   * Thay hẳn top toolbar mặc định, render ngay trong khung của bảng (nên bật
   * toàn màn hình vẫn thấy).
   *
   * Ưu tiên dùng cái này thay cho `options.renderTopToolbar` khi toolbar cần
   * đọc chính `table` (vd `<TableFullscreenToggle table={table} />`):
   * `renderTopToolbar` nằm trong options, mà options thì phải dựng TRƯỚC khi
   * có `table` — vòng phụ thuộc đó buộc nơi gọi phải lách qua `useRef`, và
   * cái ref ấy rất dễ giữ closure cũ. Ở đây thì `table` đã tồn tại sẵn lúc
   * render `<DataTable>`, nên truyền thẳng JSX là xong, không vòng vo.
   */
  topToolbar?: React.ReactNode;
  /** Floating bulk-action bar, shown while rows are selected. */
  actionBar?: React.ReactNode;
  /**
   * Thay nội dung dòng rỗng (vd `<FilteredEmptyState>` khi đang lọc). Thắng
   * `options.renderEmptyRowsFallback` — cùng lý do với `topToolbar`: nơi gọi
   * thường cần state có sau khi đã dựng `table`.
   */
  emptyState?: React.ReactNode;
}

export function DataTable<TData extends RowData>({
  table,
  topToolbar,
  actionBar,
  emptyState,
  children,
  className,
  ...props
}: DataTableProps<TData>) {
  const { isFullScreen } = table.getState();
  const { enableTopToolbar, enableBottomToolbar, renderTopToolbar, slotProps } =
    table.options;

  const paperProps = resolveSlotProp(slotProps?.paper, { table });

  return (
    <TableProvider table={table}>
      <div
        data-slot="data-table"
        {...props}
        className={cn(
          // KHÔNG `h-full` cứng — nếu không bảng 3 dòng cũng bị ép cao bằng cả
          // khung, để lại một mảng trắng rỗng bên dưới bất kể `<DataTable>`
          // đang nằm trong shell nào. `min-h-0 flex-1` là flexbox: chỉ giãn
          // KHI cha là `display:flex` và thật sự dư chỗ (đúng khuôn
          // `DataTableContainer` đã dùng) — cha không phải flex (màn không
          // `isTableShell`, xem `AppWrapper`) thì hai class này vô hiệu, bảng
          // tự co theo nội dung như HTML thường.
          "flex w-full min-h-0 flex-1 flex-col gap-1",
          isFullScreen &&
          "fixed inset-0 z-50 h-screen w-screen overflow-hidden bg-background p-4",
          className,
        )}
      >
        {enableTopToolbar &&
          (topToolbar ??
            renderTopToolbar?.({ table }) ?? (
              <DataTableTopToolbar table={table}>{children}</DataTableTopToolbar>
            ))}
        {/*
         * Paper = một thẻ duy nhất bọc bảng + bottom toolbar (pagination /
         * infinite status) — parity `MrtPaper > TableContainer + TablePagination`
         * của useAdminTable. Top toolbar ở NGOÀI paper: đó là chrome cấp trang
         * (AppToolBar), không phải nội dung thẻ.
         */}
        <div
          data-slot="data-table-paper"
          {...paperProps}
          className={cn(appDataTablePaperClass, paperProps?.className)}
        >
          <DataTableContainer table={table} emptyState={emptyState} />
          {enableBottomToolbar && <DataTableBottomToolbar table={table} />}
        </div>
        {actionBar &&
          table.getFilteredSelectedRowModel().rows.length > 0 &&
          actionBar}
      </div>
    </TableProvider>
  );
}
