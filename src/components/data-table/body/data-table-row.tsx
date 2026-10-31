"use client";

/**
 * Một hàng dữ liệu, tách riêng và bọc `React.memo`.
 *
 * ⚠️ QUY TẮC BẮT BUỘC KHI SỬA COMPARATOR Ở CUỐI FILE ⚠️
 *
 * Không bao giờ so sánh bằng cách gọi getter của TanStack (`row.getIsSelected()`,
 * `row.getIsExpanded()`, `column.getSize()`...). Những getter đó đọc state HIỆN
 * TẠI của table instance — mà instance thì ổn định qua các lần render — nên
 * `prev.row.getX()` và `next.row.getX()` luôn trả về CÙNG một giá trị. Không có
 * "giá trị cũ" nào để so, phép so luôn bằng nhau, và hàng sẽ không bao giờ
 * re-render dù state đã đổi.
 *
 * Muốn so cái gì thì cha phải chụp lại (snapshot) thành prop nguyên thuỷ tại
 * thời điểm render — xem `isSelected` / `isExpanded` bên dưới. Khi đó `prev` giữ
 * giá trị của lần render trước, `next` giữ giá trị lần này, và phép so mới có
 * nghĩa.
 *
 * Vì sao có memo: `columnSizing` đổi khi kéo resize làm cả cây re-render. Width
 * đã đi qua CSS var (xem `useColumnSizeVars`) nên nội dung hàng không phụ thuộc
 * `columnSizing`/`columnSizingInfo` — comparator cố tình bỏ qua hai state đó.
 */

import {
  type ColumnOrderState,
  type ColumnPinningState,
  flexRender,
  type Row,
  type RowData,
  type VisibilityState,
} from "@tanstack/react-table";
import * as React from "react";

import { TableCell, TableRow } from "@/components/ui/table";
import type { TableCoreInstance } from "@/hooks/table/use-table-core";
import {
  appDataTableActiveRowClass,
  appDataTableActiveRowMarker,
  appDataTableBodyCellStyle,
  appDataTableBodyRowClass,
  appDataTableBodyRowStyle,
  appDataTableHoverRowClass,
  appDataTableSelectedRowClass,
  appDataTableStripeRowClass,
} from "@/lib/table/admin-grid-surface";
import { getColumnPinningStyle } from "@/lib/table/column-utils";
import { getAlignClass, getDensityCellClass } from "@/lib/table/style-utils";
import { cn } from "@/lib/utils";
import {
  type ColumnAlign,
  type Density,
  resolveSlotProp,
  type SlotElementProps,
  type TableSlotProps,
} from "@/types/table";

import { DataTableDetailPanel } from "./data-table-detail-panel";

interface DataTableRowProps<TData extends RowData> {
  table: TableCoreInstance<TData>;
  row: Row<TData>;
  /** Kết quả `resolveSlotProp(slotProps.bodyRow, ...)` — cha đã tính sẵn. */
  rowProps: SlotElementProps | undefined;
  slotProps: TableSlotProps<TData>;
  density: Density;
  columnVisibility: VisibilityState;
  columnPinning: ColumnPinningState;
  columnOrder: ColumnOrderState;
  enableColumnBorders: boolean;
  /** Map căn lề đã resolve (số → phải...) — container tính, xem style-utils. */
  columnAlignments: ReadonlyMap<string, ColumnAlign>;
  /** Index trong row model — zebra stripe (parity AdminHtmlTable). */
  stripeIndex: number;
  /** Cha chụp `row.getIsSelected()` — xem chú thích đầu file, đừng gọi getter. */
  isSelected: boolean;
  /** Cha chụp `row.getIsExpanded()` — xem chú thích đầu file, đừng gọi getter. */
  isExpanded: boolean;
  /** Dòng đang mở ở panel chi tiết (`options.activeRowId`). */
  isActive: boolean;
  /**
   * Chỉ truyền khi virtualize: `rowVirtualizer.measureElement` — gắn lên `<tr>`
   * để đo chiều cao THẬT (hàng nhiều dòng cao hơn `estimateSize`). Đi kèm
   * `virtualIndex` vì virtualizer đọc `data-index` để biết đo hàng nào.
   */
  measureRef?: (node: HTMLTableRowElement | null) => void;
  /** Index trong danh sách ảo — phải khớp `virtualRow.index`. */
  virtualIndex?: number;
}

/**
 * So sánh nông, bỏ qua key có giá trị là function.
 *
 * `slotProps.bodyRow` là closure nên `onClick` luôn là reference MỚI mỗi lần
 * gọi lại — nhưng hành vi bên trong không đổi trừ khi `row.original` đổi.
 */
function areRowSlotPropsEqual(
  prev: SlotElementProps | undefined,
  next: SlotElementProps | undefined,
): boolean {
  if (prev === next) return true;
  if (!prev || !next) return false;

  const prevEntries = Object.entries(prev);
  if (prevEntries.length !== Object.keys(next).length) return false;

  for (const [key, prevValue] of prevEntries) {
    const nextValue = (next as Record<string, unknown>)[key];
    if (typeof prevValue === "function" && typeof nextValue === "function") {
      continue;
    }
    if (!Object.is(prevValue, nextValue)) return false;
  }

  return true;
}

function DataTableRowImpl<TData extends RowData>({
  table,
  row,
  rowProps,
  slotProps,
  density,
  columnVisibility,
  columnPinning,
  columnOrder,
  enableColumnBorders,
  columnAlignments,
  stripeIndex,
  isSelected,
  isExpanded,
  isActive,
  measureRef,
  virtualIndex,
}: DataTableRowProps<TData>) {
  const { renderDetailPanel, onRowClick } = table.options;

  // biome-ignore lint/correctness/useExhaustiveDependencies: columnVisibility/columnPinning/columnOrder điều khiển việc TanStack tính lại danh sách cell hiển thị, không phải reference của `row`.
  const cells = React.useMemo(
    () => row.getVisibleCells(),
    [row, columnVisibility, columnPinning, columnOrder],
  );

  return (
    <>
      <TableRow
        // `ref`/`data-index`: React 19 cho `ref` đi như prop thường, `TableRow`
        // spread thẳng xuống `<tr>` — virtualizer đo được hàng này.
        ref={measureRef}
        data-index={virtualIndex}
        data-state={isSelected ? "selected" : undefined}
        data-active-row={isActive ? "true" : undefined}
        onClick={onRowClick ? () => onRowClick({ row, table }) : undefined}
        {...rowProps}
        style={
          density === "compact"
            ? {
                ...appDataTableBodyRowStyle,
                ...rowProps?.style,
              }
            : rowProps?.style
        }
        className={cn(
          onRowClick && "cursor-pointer",
          // Drop default muted border; body cells draw `--grid-border`.
          "border-b-0",
          density === "compact" && appDataTableBodyRowClass,
          !isSelected && !isActive && appDataTableStripeRowClass(stripeIndex),
          appDataTableHoverRowClass,
          isActive && appDataTableActiveRowClass,
          isSelected && appDataTableSelectedRowClass,
          rowProps?.className,
        )}
      >
        {cells.map((cell, index) => {
          const cellProps = resolveSlotProp(slotProps?.bodyCell, {
            table,
            cell,
          });
          const align = columnAlignments.get(cell.column.id);
          const pinStyle = getColumnPinningStyle({
            column: cell.column,
            withBorder: true,
            borderColor: "var(--grid-border)",
          });

          const sharedCellStyle = {
            ...pinStyle,
            width: `calc(var(--col-${cell.column.id}-size) * 1px)`,
            ...(isActive && index === 0
              ? {
                  boxShadow: appDataTableActiveRowMarker(pinStyle.boxShadow),
                }
              : null),
            // Inline để thắng `text-[length:var(--grid-font-size,12px)]` mà
            // `getDensityCellClass` gắn qua className (đọc từ token dùng
            // chung) — spread trước `cellProps?.style` nên caller vẫn override
            // được nếu cần. text-sm (14px).
            fontSize: "14px",
            ...cellProps?.style,
          };

          return (
            <TableCell
              key={cell.id}
              {...cellProps}
              style={
                density === "compact"
                  ? appDataTableBodyCellStyle(sharedCellStyle)
                  : {
                      ...sharedCellStyle,
                      borderBottom: "1px solid var(--grid-border)",
                    }
              }
              className={cn(
                "transition-colors",
                // KHÔNG thêm `!p-0` cho compact: padding đi từ inline
                // `appDataTableBodyCellStyle` (token 4×12). `!p-0` từng bị thêm
                // để trung hoà mặc định TableCell nhưng `!important` đè luôn cả
                // inline style → dữ liệu dính sát đường kẻ.
                getDensityCellClass(density),
                align && getAlignClass(align),
                // Cột ghim tự vẽ viền bằng box-shadow trong
                // getColumnPinningStyle — border-e ở đây chỉ dành cho cột
                // thường.
                enableColumnBorders &&
                  index < cells.length - 1 &&
                  !cell.column.getIsPinned() &&
                  "border-e border-e-[var(--grid-border)]",
                cellProps?.className,
              )}
            >
              {flexRender(cell.column.columnDef.cell, cell.getContext())}
            </TableCell>
          );
        })}
      </TableRow>
      {renderDetailPanel && isExpanded && (
        <DataTableDetailPanel table={table} row={row} />
      )}
    </>
  );
}

export const DataTableRow = React.memo(DataTableRowImpl, (prev, next) => {
  if (prev.row.id !== next.row.id) return false;
  if (prev.row.original !== next.row.original) return false;
  // Snapshot do cha chụp, KHÔNG phải getter — xem chú thích đầu file.
  if (prev.isSelected !== next.isSelected) return false;
  if (prev.isExpanded !== next.isExpanded) return false;
  if (prev.isActive !== next.isActive) return false;
  if (prev.stripeIndex !== next.stripeIndex) return false;
  // Không so `measureRef` (identity ổn định từ virtualizer), nhưng `data-index`
  // đổi mà bỏ qua re-render thì virtualizer gán số đo vào SAI hàng.
  if (prev.virtualIndex !== next.virtualIndex) return false;
  if (prev.density !== next.density) return false;
  if (prev.columnVisibility !== next.columnVisibility) return false;
  if (prev.columnPinning !== next.columnPinning) return false;
  if (prev.columnOrder !== next.columnOrder) return false;
  if (prev.enableColumnBorders !== next.enableColumnBorders) return false;
  // Map do container memo — identity chỉ đổi khi data/cột hiển thị đổi, không
  // đổi trong lúc kéo resize (đúng điều kiện memo của hàng).
  if (prev.columnAlignments !== next.columnAlignments) return false;
  if (!areRowSlotPropsEqual(prev.rowProps, next.rowProps)) return false;

  // Props coi như bằng nhau — bỏ qua re-render (đúng lúc đang resize).
  return true;
}) as typeof DataTableRowImpl;
