"use client";

import type { RowData } from "@tanstack/react-table";

import { DataTableInfiniteStatus } from "@/components/data-table/toolbar/data-table-infinite-status";
import { DataTablePagination } from "@/components/data-table/toolbar/data-table-pagination";
import type { TableCoreInstance } from "@/hooks/table/use-table-core";
import { cn } from "@/lib/utils";
import { resolveSlotProp } from "@/types/table";

interface DataTableBottomToolbarProps<TData extends RowData>
  extends React.ComponentProps<"div"> {
  table: TableCoreInstance<TData>;
}

export function DataTableBottomToolbar<TData extends RowData>({
  table,
  className,
  ...props
}: DataTableBottomToolbarProps<TData>) {
  const {
    enableInfiniteScroll,
    renderBottomToolbarCustomActions,
    slotProps,
  } = table.options;
  const toolbarProps = resolveSlotProp(slotProps?.bottomToolbar, { table });

  const customActions = renderBottomToolbarCustomActions?.({ table });
  // Cuộn vô hạn không có trang: thay pagination bằng thanh "Đã tải X / Y"
  // (parity useAdminTable infinite) thay vì để thanh dưới trống trơn.
  const showPagination =
    !enableInfiniteScroll && table.options.enablePagination !== false;

  if (!customActions && !showPagination && !enableInfiniteScroll) return null;

  return (
    <div
      {...toolbarProps}
      {...props}
      className={cn(
        // Nằm TRONG paper (xem data-table.tsx) — border-t tách khỏi vùng bảng
        // như TablePagination của MRT bên trong MrtPaper.
        "flex w-full flex-col gap-2 border-t border-border",
        toolbarProps?.className,
        className,
      )}
    >
      {customActions}
      {enableInfiniteScroll ? (
        <DataTableInfiniteStatus table={table} />
      ) : (
        showPagination && <DataTablePagination table={table} />
      )}
    </div>
  );
}
