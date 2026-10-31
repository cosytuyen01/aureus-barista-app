"use client";

/**
 * Row virtualizer cho `DataTableBody` — parity `heavyGrid` của useAdminTable.
 *
 * Vùng cuộn thật là div `[data-slot="table-container"]` bên trong container
 * (cùng quy ước với `useInfiniteScroll`). Vì container (`DataTableContainer`)
 * render bọc ngoài cùng và `containerRef` được gán đồng bộ vào `<div ref>` ở
 * cùng render đó, scroll element đã có sẵn ngay từ lần mount đầu — không cần
 * capture qua state indirection.
 */

import type { RefObject } from "react";
import type { RowData } from "@tanstack/react-table";
import { useVirtualizer, type Virtualizer } from "@tanstack/react-virtual";

import type { TableCoreInstance } from "@/hooks/table/use-table-core";
import { gridSize } from "@/lib/configs/admin-grid-tokens";

const SCROLLER_SELECTOR = '[data-slot="table-container"]';

/** Overscan 8 dòng — cùng giá trị `rowVirtualizerOptions` của useAdminTable. */
const OVERSCAN = 8;

/**
 * Đo chiều cao THẬT của hàng sau khi mount, thay vì tin `estimateSize`.
 *
 * `gridSize.rowMinHeight` (32px) chỉ là chiều cao TỐI THIỂU — hàng có ô nhiều
 * dòng (vd cột Email của bảng nhân viên render 2 dòng "Công ty:"/"Cá nhân:")
 * cao gấp đôi. Nếu để virtualizer tin ước lượng 32px cho mọi hàng thì tổng
 * chiều cao vùng cuộn tính thiếu ~2 lần: thanh cuộn ngắn hơn nội dung thật,
 * ánh xạ scrollTop → index lệch dần (cuộn tới đâu nhảy tới đó), và ngưỡng
 * "gần đáy → nạp tiếp" của `useInfiniteScroll` bắn sai chỗ.
 *
 * Cần cả `data-index` trên `<tr>` — virtualizer đọc attribute đó để biết vừa
 * đo được hàng nào (xem `data-table-body.tsx` truyền xuống `DataTableRow`).
 */
function measureRowElement(
  element: Element,
  _entry: ResizeObserverEntry | undefined,
  _instance: Virtualizer<HTMLElement, Element>,
): number {
  return element.getBoundingClientRect().height;
}

interface UseTableRowVirtualizerProps<TData extends RowData> {
  table: TableCoreInstance<TData>;
  /** Ref tới phần tử BAO NGOÀI vùng cuộn — hook tự tìm vùng cuộn bên trong. */
  containerRef: RefObject<HTMLElement | null>;
  enabled: boolean;
}

export function useTableRowVirtualizer<TData extends RowData>({
  table,
  containerRef,
  enabled,
}: UseTableRowVirtualizerProps<TData>): Virtualizer<HTMLElement, Element> | null {
  const rowCount = table.getRowModel().rows.length;

  const virtualizer = useVirtualizer({
    count: rowCount,
    // Sync từ ref — khi `enabled` bật và container đã mount thì
    // `[data-slot="table-container"]` đã có sẵn trong DOM, không cần state
    // indirection. Pattern này giống `use-data-grid.ts:2337-2357` đã chạy
    // không warning. Khi `enabled` tắt hoặc ref rỗng, virtualizer tự dùng
    // `initialRect` nội bộ.
    getScrollElement: () =>
      containerRef.current?.querySelector<HTMLElement>(SCROLLER_SELECTOR) ??
      null,
    estimateSize: () => gridSize.rowMinHeight,
    measureElement: measureRowElement,
    overscan: OVERSCAN,
    // React 19 stricter: `flushSync` từ measurement-notify bị cấm trong
    // lifecycle. `useFlushSync: false` bỏ flush sync, React batch update tự
    // nhiên — đổi lại có thể 1-frame visual offset khi scroll adjust sau
    // measurement, không đáng kể so với việc bỏ `measureElement` (mất đo
    // chiều cao thật cho hàng nhiều dòng).
    useFlushSync: false,
  });

  return enabled ? virtualizer : null;
}
