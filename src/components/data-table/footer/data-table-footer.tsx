"use client";

import { flexRender, type RowData } from "@tanstack/react-table";

import { TableCell, TableFooter, TableRow } from "@/components/ui/table";
import type { TableCoreInstance } from "@/hooks/table/use-table-core";
import { getColumnPinningStyle } from "@/lib/table/column-utils";
import { getAlignClass, getDensityCellClass } from "@/lib/table/style-utils";
import { cn } from "@/lib/utils";
import { type ColumnAlign, resolveSlotProp } from "@/types/table";

interface DataTableFooterProps<TData extends RowData> {
  table: TableCoreInstance<TData>;
  /** Map căn lề đã resolve (số → phải...) — container tính, xem style-utils. */
  columnAlignments: ReadonlyMap<string, ColumnAlign>;
}

/**
 * Summary footer. Rendered only when at least one column declares a `footer`,
 * matching the `showSummaryFooter` behavior of the reference MRT screens.
 */
export function DataTableFooter<TData extends RowData>({
  table,
  columnAlignments,
}: DataTableFooterProps<TData>) {
  const { density } = table.getState();
  const {
    enableColumnBorders,
    enableSummaryFooter,
    enableStickyFooter,
    slotProps,
  } = table.options;

  const hasFooter = table
    .getVisibleLeafColumns()
    .some((column) => column.columnDef.footer);

  if (!enableSummaryFooter || !hasFooter) return null;

  const footerProps = resolveSlotProp(slotProps?.footer, { table });
  const footerRowProps = resolveSlotProp(slotProps?.footerRow, { table });

  return (
    <TableFooter
      {...footerProps}
      className={cn(
        enableStickyFooter &&
          "sticky bottom-0 z-10 bg-muted shadow-[0_-6px_10px_-3px_rgb(15_23_42_/_0.18)] [--foot-pinned-bg:var(--muted)] [--foot-border:color-mix(in_oklch,var(--border)_80%,var(--foreground)_20%)]",
        footerProps?.className,
      )}
    >
      {table.getFooterGroups().map((footerGroup) => (
        <TableRow key={footerGroup.id} {...footerRowProps}>
          {footerGroup.headers.map((header, index, headers) => {
            const cellProps = resolveSlotProp(slotProps?.footerCell, {
              table,
              header,
            });
            const align = columnAlignments.get(header.column.id);

            return (
              <TableCell
                key={header.id}
                colSpan={header.colSpan}
                {...cellProps}
                style={{
                  ...getColumnPinningStyle({
                    column: header.column,
                    withBorder: true,
                    // Fallback `var(--background)`/`var(--border)` giữ đúng
                    // hành vi cũ nếu `enableStickyFooter` tắt (lúc đó class ở
                    // trên không set 2 biến `--foot-*`).
                    background: "var(--foot-pinned-bg, var(--background))",
                    borderColor: "var(--foot-border, var(--border))",
                  }),
                  // header.id ở footer trùng với header.id tương ứng ở phần
                  // head (cùng cột) — dùng chung biến --header- đã tính sẵn.
                  width: `calc(var(--header-${header.id}-size) * 1px)`,
                  ...cellProps?.style,
                }}
                className={cn(
                  getDensityCellClass(density),
                  // Viền trên vẽ trên TỪNG ô (không phải cả tfoot) để cột ghim
                  // vẫn mang theo viền khi cuộn ngang — parity MRT.
                  "border-t border-t-[var(--grid-footer-border)] font-bold",
                  align && getAlignClass(align),
                  // Cột ghim tự vẽ viền bằng box-shadow (đọc `--foot-border`
                  // qua `borderColor` ở trên), xem data-table-body. Ô thường
                  // dùng `border-e-[var(--foot-border,...)]` — cùng biến, cùng
                  // màu — thay vì `border-e` trần (ăn theo `--border` mặc định
                  // của body, quá nhạt trên nền `bg-muted` của footer).
                  enableColumnBorders &&
                    index < headers.length - 1 &&
                    !header.column.getIsPinned() &&
                    "border-e border-e-[var(--foot-border,var(--border))]",
                  cellProps?.className,
                )}
              >
                {header.isPlaceholder
                  ? null
                  : flexRender(
                      header.column.columnDef.footer,
                      header.getContext(),
                    )}
              </TableCell>
            );
          })}
        </TableRow>
      ))}
    </TableFooter>
  );
}
