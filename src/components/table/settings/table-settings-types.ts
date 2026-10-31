/**
 * Shape of the user-facing table settings sheet.
 *
 * A feature module declares its own settings type extending
 * `BaseTableSettings`, plus builders that translate it into TanStack state
 * (`columnOrder`, `columnVisibility`, `columnSizing`, `columnPinning`) — the
 * same split the reference MRT module uses.
 *
 * `TableSettingsLabels` là alias của nhóm `settings` trong `TableLocalization`
 * (xem `@/types/table`) — component trong folder này không tự đọc dict của
 * app, chỉ nhận `labels` qua prop, không truyền thì rơi xuống localization
 * của bảng (`useTableLocalization`).
 */

import type { TableSettingsStrings } from "@/types/table";

export interface BaseTableSettings {
  showMultiRowSelection: boolean;
  showSummaryFooter: boolean;
  enableInfiniteScroll: boolean;
  pinLeftColumns: string[];
  pinRightColumns: string[];
  hiddenColumnIds: string[];
  columnOrder: string[];
  columnSizing: Record<string, number>;
}

export interface TableColumnLayoutOption {
  id: string;
  label: string;
  defaultSize: number;
  minSize: number;
  maxSize: number;
}

export type TableSettingsLabels = TableSettingsStrings;

/**
 * Resort `ids` to match their relative position in `order`.
 *
 * Used to keep `pinLeftColumns`/`pinRightColumns` sorted the same way as
 * `columnOrder` — the data-table renders pinned columns in the DOM in
 * `pinLeftColumns`/`pinRightColumns` order (see `computeColumnSizeVars`,
 * which computes the sticky `--col-*-start/-end` offsets by walking those
 * same arrays), not in `columnOrder`. Whenever the two disagree on the
 * relative order of two pinned columns, the rendered table stops matching
 * what "Bố cục cột" shows and what the user just dragged. Called both from
 * `TableSettingsColumnList` (on every pin *and* every drag) and from each
 * module's `reconcile*TableSettings` (to repair state saved before this
 * invariant existed).
 */
export function sortByOrder(
  order: readonly string[],
  ids: readonly string[],
): string[] {
  const orderIndex = new Map(order.map((id, index) => [id, index]));
  return [...ids].sort(
    (a, b) => (orderIndex.get(a) ?? 0) - (orderIndex.get(b) ?? 0),
  );
}
