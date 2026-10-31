"use client";

import { flexRender, type Header, type RowData } from "@tanstack/react-table";

import { DataTableColumnResizer } from "@/components/data-table/head/data-table-column-resizer";
import { DataTableHeadMenu } from "@/components/data-table/head/data-table-head-menu";
import {
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import type { TableCoreInstance } from "@/hooks/table/use-table-core";
import { appDataTableHeadClass, appDataTableHeadCellStyle } from "@/lib/table/admin-grid-surface";
import { useTableLocalization } from "@/lib/table/localization";
import { getColumnPinningStyle } from "@/lib/table/column-utils";
import { getDensityHeadClass } from "@/lib/table/style-utils";
import { cn } from "@/lib/utils";
import { getIsDisplayColumn, resolveSlotProp } from "@/types/table";

interface DataTableHeadProps<TData extends RowData> {
  table: TableCoreInstance<TData>;
}

/**
 * Header string thì bọc dropdown (sắp xếp / ghim / ẩn); header là function thì
 * để nguyên cho caller tự quyết — cùng quy tắc data-grid đang dùng.
 */
function getPlainLabel<TData extends RowData>(
  header: Header<TData, unknown>,
): string | null {
  if (getIsDisplayColumn(header.column.id)) return null;

  const raw = header.column.columnDef.header;
  if (typeof raw === "string") return raw;

  return typeof header.column.columnDef.meta?.label === "string"
    ? header.column.columnDef.meta.label
    : null;
}

export function DataTableHead<TData extends RowData>({
  table,
}: DataTableHeadProps<TData>) {
  const density = table.getState().density ?? "compact";
  const {
    enableColumnResizing,
    enableStickyHeader,
    enableColumnBorders = true,
    slotProps,
  } = table.options;
  const loc = useTableLocalization(table);
  const d = loc;

  const headMenuLabels = {
    sortColumnHint: d.sort.sortColumnHint,
    sortedColumnAsc: d.sort.sortedColumnAsc,
    sortedColumnDesc: d.sort.sortedColumnDesc,
    pinToLeft: d.column.pinToLeft,
    pinToRight: d.column.pinToRight,
    unpin: d.column.unpin,
    hideColumn: d.column.hideColumn,
  };

  const headProps = resolveSlotProp(slotProps?.head, { table });
  const headRowProps = resolveSlotProp(slotProps?.headRow, { table });

  return (
    <TableHeader
      {...headProps}
      className={cn(
        enableStickyHeader && "sticky top-0 z-10",
        // Admin-grid header tokens (parity AdminDataGrid / AdminHtmlTable).
        // `--head-pinned-bg` + `--head-border` keep pinned cells + dividers
        // on the same opaque band (see admin-grid-surface).
        appDataTableHeadClass,
        headProps?.className,
      )}
    >
      {table.getHeaderGroups().map((headerGroup) => (
        <TableRow
          key={headerGroup.id}
          {...headRowProps}
          className={cn("hover:bg-transparent", headRowProps?.className)}
        >
          {headerGroup.headers.map((header, index) => {
            const cellProps = resolveSlotProp(slotProps?.headCell, {
              table,
              header,
            });
            const label = getPlainLabel(header);
            const isLast = index === headerGroup.headers.length - 1;

            return (
              <TableHead
                key={header.id}
                colSpan={header.colSpan}
                {...cellProps}
                style={{
                  ...getColumnPinningStyle({
                    column: header.column,
                    withBorder: true,
                    // Đọc biến đặt trên <thead> ở trên. Fallback giữ đúng hành
                    // vi cũ nếu ai đó thay className của head mà quên khai biến.
                    background: "var(--head-pinned-bg, var(--muted))",
                    borderColor: "var(--head-border, var(--border))",
                  }),
                  // Qua CSS var — xem useColumnSizeVars. Dùng --header- (không
                  // phải --col-) vì header có thể colSpan nhiều cột.
                  width: `calc(var(--header-${header.id}-size) * 1px)`,
                  ...(density === "compact" ? appDataTableHeadCellStyle : null),
                  // Inline để thắng `text-[length:var(--grid-font-size,12px)]`
                  // đặt trên `<table>` cha (admin-grid-surface) lẫn class
                  // density — style trên chính phần tử luôn thắng class cùng
                  // layer không có `!important`. text-sm (14px).
                  fontSize: "14px",
                  ...cellProps?.style,
                }}
                className={cn(
                  // Compact: padding từ `!px-3 !py-1` trong density head class
                  // (khớp token 4×12). Tuyệt đối không `!p-0` — `!important`
                  // sẽ đè cả inline `appDataTableHeadCellStyle`.
                  getDensityHeadClass(density),
                  // Quy ước: TIÊU ĐỀ header luôn căn giữa, bất kể body căn gì
                  // (body: số → phải...). Nhánh có menu thì DataTableHeadMenu
                  // tự căn giữa bên trong trigger absolute.
                  "text-center",
                  // Cột ghim tự vẽ viền bằng box-shadow trong
                  // getColumnPinningStyle — border-e ở đây chỉ dành cho cột
                  // thường (nếu để cả hai, cột ghim kế tiếp sẽ đè mất border-e).
                  // Cùng dùng `--head-border` để hai kiểu vẽ ra đúng một màu.
                  enableColumnBorders &&
                    !isLast &&
                    !header.column.getIsPinned() &&
                    "border-e border-e-[var(--head-border,var(--border))]",
                  cellProps?.className,
                )}
              >
                {header.isPlaceholder ? null : label ? (
                  <DataTableHeadMenu
                    header={header}
                    table={table}
                    label={label}
                    labels={headMenuLabels}
                    density={density}
                  />
                ) : (
                  flexRender(
                    header.column.columnDef.header,
                    header.getContext(),
                  )
                )}
                {enableColumnResizing && header.column.getCanResize() && (
                  <DataTableColumnResizer
                    header={header}
                    table={table}
                    label={label ?? header.column.id}
                    isLast={isLast}
                  />
                )}
              </TableHead>
            );
          })}
        </TableRow>
      ))}
    </TableHeader>
  );
}
