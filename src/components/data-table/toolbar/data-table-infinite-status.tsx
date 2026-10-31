"use client";

/**
 * Thanh trạng thái cuộn vô hạn — "Đã tải X / Y bản ghi" + mini progress bar.
 *
 * Parity `renderBottomToolbarCustomActions` của `useAdminTable` (nhánh
 * `infinite`): cuộn vô hạn không còn khái niệm trang, nhưng người dùng vẫn
 * cần biết đã tải bao nhiêu trên tổng bao nhiêu — trước đây AppDataTable tắt
 * hẳn bottom toolbar nên mất phản hồi này.
 *
 * `total` lấy từ option `rowCount` của TanStack (caller truyền tổng từ
 * server). Không khai `rowCount` thì chỉ hiện số đã tải, không có thanh %.
 */

import type { RowData } from "@tanstack/react-table";
import * as React from "react";

import type { TableCoreInstance } from "@/hooks/table/use-table-core";
import { useTableLocalization } from "@/lib/table/localization";
import { cn } from "@/lib/utils";

interface DataTableInfiniteStatusProps<TData extends RowData>
  extends React.ComponentProps<"div"> {
  table: TableCoreInstance<TData>;
}

export function DataTableInfiniteStatus<TData extends RowData>({
  table,
  className,
  ...props
}: DataTableInfiniteStatusProps<TData>) {
  const loc = useTableLocalization(table);
  const tp = loc.pagination;

  // `options.data.length` = số dòng ĐÃ fetch về client (mọi trang đã nạp),
  // không qua row model để khỏi phụ thuộc filter/sort đang áp.
  const fetched = table.options.data.length;
  const total = table.options.rowCount ?? null;

  const fmt = (n: number) => n.toLocaleString(loc.dateLocale);

  const label =
    total != null
      ? tp.infiniteFetched
          .replace("{fetched}", fmt(fetched))
          .replace("{total}", fmt(total))
      : tp.infiniteFetchedCount.replace("{fetched}", fmt(fetched));

  const pct =
    total != null && total > 0 ? Math.min((fetched / total) * 100, 100) : null;

  return (
    <div
      className={cn(
        "flex w-full items-center gap-3 p-1 text-[length:var(--grid-font-size,12px)] leading-none",
        className,
      )}
      {...props}
    >
      {pct != null && (
        <span
          className="relative h-1.5 w-24 overflow-hidden rounded-full bg-muted"
          role="progressbar"
          aria-valuenow={Math.round(pct)}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-label={label}
        >
          <span
            className="absolute inset-y-0 left-0 bg-primary transition-[width] duration-200"
            style={{ width: `${pct}%` }}
          />
        </span>
      )}
      <span className="whitespace-nowrap text-muted-foreground tabular-nums">
        {label}
      </span>
      {table.options.isFetchingNextPage ? (
        <span className="text-muted-foreground">
          {loc.progressBar.loading}…
        </span>
      ) : null}
    </div>
  );
}
