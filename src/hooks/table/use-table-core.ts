"use client";

/**
 * Shared table core — the analog of MRT's `useMRT_TableOptions` +
 * `useMRT_TableInstance` + `useMRT_DisplayColumns`.
 *
 * The contract this establishes is the whole point of the refactor: **the table
 * instance is the only transport**. Renderers, slot props, localization and the
 * extra MRT-style state all ride on `table.options` / `table.getState()`, so a
 * renderer only ever needs `{ table }` — never a spread of loose props.
 *
 * Layering:
 *   useTableCore            ← this file: defaults, display columns, extra state
 *     ├─ useDataTable       ← adds URL state, pagination, advanced filters
 *     └─ useDataGrid        ← adds cell selection, editing, paste, virtualizer
 */

import {
  getCoreRowModel,
  getSortedRowModel,
  type RowData,
  type TableState,
  type Table as TanstackTable,
  useReactTable,
} from "@tanstack/react-table";
import * as React from "react";

import {
  gridHeaderSizing,
  minColumnSizeForHeader,
} from "@/lib/configs/admin-grid-tokens";

import {
  resolveLocalization,
  useTableLocalizationContext,
} from "@/lib/table/localization";
import { DISPLAY_COLUMN_IDS } from "@/types/table";
import type {
  TableCoreOptions,
  TableCoreState,
  TableExtraState,
  TableLocalization,
  TableSlotProps,
} from "@/types/table";
import { useTableDisplayColumns } from "./use-table-display-columns";
import {
  type TableExtraStateHandle,
  useTableExtraState,
} from "./use-table-extra-state";

/**
 * The MRT-style additions layered on top of TanStack's resolved options.
 * Kept separate from `TableOptionsResolved` so the instance type below can
 * intersect the two and stay assignable to a plain `Table<TData>`.
 */
export interface DefinedTableCoreOptions<TData extends RowData>
  extends Omit<
    TableCoreOptions<TData>,
    "columns" | "data" | "state" | "initialState"
  > {
  localization: TableLocalization;
  slotProps: TableSlotProps<TData>;
  layoutMode: NonNullable<TableCoreOptions<TData>["layoutMode"]>;
  enableTopToolbar: boolean;
  enableBottomToolbar: boolean;
  enableToolbarInternalActions: boolean;
  enableDensityToggle: boolean;
  enableFullScreenToggle: boolean;
  enableColumnVisibilityToggle: boolean;
  enableColumnFilterToggle: boolean;
  enableTableSettings: boolean;
  enableStickyHeader: boolean;
  enableSummaryFooter: boolean;
  enableStickyFooter: boolean;
  enableStickyAppendRow: boolean;
  enableColumnBorders: boolean;
  enablePagination: boolean;
  pageSizeOptions: number[];
  enableRowNumbers: boolean;
  enableRowActions: boolean;
  positionActionsColumn: "first" | "last";
  positionExpandColumn: "first" | "last";
  enableInfiniteScroll: boolean;
  infiniteScrollThreshold: number;
  enableRowVirtualization: boolean;
  idPrefix: string;
}

/**
 * The instance every renderer takes.
 *
 * `options` intersects TanStack's resolved options with ours, so the instance
 * remains a valid `Table<TData>` and can still be handed to any plain TanStack
 * helper. Only `getState` is replaced outright — an intersection there would
 * resolve to the narrower TanStack return type and hide the extra state.
 */
export type TableCoreInstance<TData extends RowData> = Omit<
  TanstackTable<TData>,
  "getState"
> & {
  options: TanstackTable<TData>["options"] & DefinedTableCoreOptions<TData>;
  getState: () => TableCoreState;
  /** Setters for the extra state, mirroring TanStack's `setX` naming. */
  extra: TableExtraStateHandle;
};

const DEFAULT_PAGE_SIZE_OPTIONS = [10, 20, 30, 40, 50];
const DEFAULT_INFINITE_SCROLL_THRESHOLD_PX = 400;

let idCounter = 0;

export function useTableCore<TData extends RowData>(
  options: TableCoreOptions<TData>,
): TableCoreInstance<TData> {
  const {
    columns,
    state,
    initialState,
    localization: localizationOverrides,
    slotProps,
    layoutMode = "semantic",
    enableTopToolbar = true,
    enableBottomToolbar = true,
    enableToolbarInternalActions = true,
    enableDensityToggle = true,
    enableFullScreenToggle = true,
    enableColumnVisibilityToggle = true,
    enableColumnFilterToggle = true,
    enableTableSettings = false,
    enableStickyHeader = true,
    enableSummaryFooter = true,
    enableStickyFooter = false,
    enableStickyAppendRow = false,
    enableColumnBorders = true,
    enablePagination = true,
    pageSizeOptions = DEFAULT_PAGE_SIZE_OPTIONS,
    enableRowSelection,
    enableRowNumbers = false,
    enableRowActions = false,
    positionActionsColumn = "last",
    positionExpandColumn = "first",
    enableInfiniteScroll = false,
    infiniteScrollThreshold = DEFAULT_INFINITE_SCROLL_THRESHOLD_PX,
    enableRowVirtualization = false,
    hasNextPage,
    isFetchingNextPage,
    onFetchMore,
    activeRowId,
    getRowActiveKey,
    onRowClick,
    isLoading,
    renderRowActions,
    renderDetailPanel,
    renderTopToolbar,
    renderTopToolbarCustomActions,
    renderBottomToolbarCustomActions,
    renderToolbarAlertBannerContent,
    renderEmptyRowsFallback,
    renderAppendRow,
    idPrefix: idPrefixProp,
    ...tableOptions
  } = options;

  // Stable per-instance prefix so two tables on one page keep distinct DOM ids.
  const idPrefix = React.useMemo(
    () => idPrefixProp ?? `dt-${++idCounter}`,
    [idPrefixProp],
  );

  // Gộp ngay tại đây để `table.options.localization` LUÔN là object đầy đủ:
  // component nào có sẵn `table` thì đọc thẳng, khỏi cần hook. Thứ tự ưu tiên
  // là mặc định → context của app → override truyền cho riêng bảng này.
  const localizationFromContext = useTableLocalizationContext();
  const localization = React.useMemo(
    () => resolveLocalization(localizationFromContext, localizationOverrides),
    [localizationFromContext, localizationOverrides],
  );

  const extraStateInput = React.useMemo(() => pickExtraState(state), [state]);

  // `isLoading` là một cờ duy nhất caller truyền vào; hai state hiển thị suy ra
  // từ nó ở đây thay vì bắt mỗi màn hình tự nhớ quy tắc (xem chú thích
  // `isLoading` trong TableCoreOptions). Spread `extraStateInput` sau cùng để
  // state truyền tay vẫn thắng.
  const rowCount = (tableOptions.data as unknown[] | undefined)?.length ?? 0;
  const resolvedExtraState = React.useMemo(() => {
    if (isLoading === undefined) return extraStateInput;
    return {
      showProgressBars: isLoading,
      showSkeletons: isLoading && rowCount === 0,
      ...extraStateInput,
    };
  }, [isLoading, rowCount, extraStateInput]);

  const extra = useTableExtraState({
    initialState: pickExtraState(initialState),
    state: resolvedExtraState,
  });

  // Sàn độ rộng cột tính từ nhãn header để tiêu đề không bị clip khi kéo nhỏ.
  const sizedColumns = React.useMemo(
    () => withHeaderAwareColumnSizes(columns),
    [columns],
  );

  const allColumns = useTableDisplayColumns<TData>({
    columns: sizedColumns,
    localization,
    enableRowSelection,
    enableRowNumbers,
    enableRowActions,
    positionActionsColumn,
    positionExpandColumn,
    renderRowActions,
    renderDetailPanel,
  });

  // STT/chọn dòng ghim trái, Actions ghim phải — MẶC ĐỊNH, không module nào
  // phải tự khai lại trong `build*ColumnPinning` của mình (so với trước đây,
  // mỗi module tự tay prepend/append hai id này, dễ quên — `merchants-hybrid`
  // là ví dụ: có `enableRowActions` nhưng lib không hề thêm
  // `DISPLAY_COLUMN_IDS.actions` vào `right`, nên Actions không ghim dù đã
  // tưởng là mặc định).
  //
  // Chỉ ghép thêm khi module CHƯA tự liệt kê id đó (check `includes`) — module
  // cũ tự ghim tay vẫn chạy đúng, không bị ghim đôi. Bỏ qua Actions khi
  // `positionActionsColumn: "first"`: ghim phải một cột đang hiển thị ở ĐẦU
  // bảng chỉ gây lệch UI, không có ý nghĩa.
  const columnPinning = React.useMemo(() => {
    const callerPinning = state?.columnPinning;
    const pinSelectLeft = !!enableRowSelection || enableRowNumbers;
    const pinActionsRight =
      enableRowActions && !!renderRowActions && positionActionsColumn !== "first";

    if (!pinSelectLeft && !pinActionsRight) return callerPinning;

    const left = callerPinning?.left ?? [];
    const right = callerPinning?.right ?? [];

    return {
      left:
        pinSelectLeft && !left.includes(DISPLAY_COLUMN_IDS.select)
          ? [DISPLAY_COLUMN_IDS.select, ...left]
          : left,
      right:
        pinActionsRight && !right.includes(DISPLAY_COLUMN_IDS.actions)
          ? [...right, DISPLAY_COLUMN_IDS.actions]
          : right,
    };
  }, [
    state?.columnPinning,
    enableRowSelection,
    enableRowNumbers,
    enableRowActions,
    renderRowActions,
    positionActionsColumn,
  ]);

  const resolvedState = React.useMemo(
    () => (columnPinning ? { ...state, columnPinning } : state),
    [state, columnPinning],
  );

  const table = useReactTable<TData>({
    getCoreRowModel: getCoreRowModel(),
    // Trước đây thiếu — `enableSorting` (bảng hay cột) chỉ khiến header hiện
    // mũi tên/phản hồi click, KHÔNG sắp xếp lại hàng thật vì `getRowModel()`
    // không có gì để đọc `sorting` state ra. An toàn thêm vô điều kiện: caller
    // có `manualSorting: true` (sort server-side, tự truyền `state.sorting` +
    // `onSortingChange`) thì TanStack tự bỏ qua bước sắp lại cục bộ này —
    // row model vẫn theo đúng thứ tự server trả về.
    getSortedRowModel: getSortedRowModel(),
    ...tableOptions,
    columns: allColumns,
    enableRowSelection,
    state: pickTanstackState(resolvedState),
    initialState: pickTanstackState(initialState),
  });

  // Attach the MRT-style surface so renderers can read everything off `table`.
  const instance = table as unknown as TableCoreInstance<TData>;

  instance.options = {
    ...table.options,
    localization,
    slotProps: slotProps ?? {},
    layoutMode,
    enableTopToolbar,
    // Cuộn vô hạn thì không còn khái niệm trang: force tắt pagination. Bottom
    // toolbar GIỮ nguyên theo caller — khi bật, nó render thanh trạng thái
    // "Đã tải X / Y" (xem DataTableBottomToolbar) thay vì bị tắt cưỡng ép.
    enableBottomToolbar,
    enableToolbarInternalActions,
    enableDensityToggle,
    enableFullScreenToggle,
    enableColumnVisibilityToggle,
    enableColumnFilterToggle,
    enableTableSettings,
    enableStickyHeader,
    enableSummaryFooter,
    enableStickyFooter,
    enableStickyAppendRow,
    enableColumnBorders,
    enablePagination: enableInfiniteScroll ? false : enablePagination,
    pageSizeOptions,
    enableRowNumbers,
    enableRowActions,
    positionActionsColumn,
    positionExpandColumn,
    enableInfiniteScroll,
    infiniteScrollThreshold,
    enableRowVirtualization,
    hasNextPage,
    isFetchingNextPage,
    onFetchMore,
    activeRowId,
    getRowActiveKey,
    onRowClick,
    isLoading,
    renderRowActions,
    renderDetailPanel,
    renderTopToolbar,
    renderTopToolbarCustomActions,
    renderBottomToolbarCustomActions,
    renderToolbarAlertBannerContent,
    renderEmptyRowsFallback,
    renderAppendRow,
    idPrefix,
  };

  const getTanstackState = table.getState;
  instance.getState = () =>
    ({ ...getTanstackState(), ...extractExtraState(extra) }) as TableCoreState;
  instance.extra = extra;

  return instance;
}

// ─── Helpers ─────────────────────────────────────────────────────────────────

/**
 * Nâng `minSize` mỗi cột lên ít nhất bằng bề rộng nhãn header (12px + padding +
 * icon sort) để tiêu đề không bị cắt khi cột bị kéo nhỏ.
 *
 * Chỉ chạm `size` khi caller đã khai tường minh — TanStack mặc định `size = 150`
 * khi def để trống, nên gán `size = headerMin` (thường ~72–120px) sẽ vô tình
 * THU HẸP mọi cột.
 *
 * `HEADER_MENU_CHROME_PX`: chrome của header căn giữa (`DataTableHeadMenu`) chừa
 * `px-6` (48px) khi có chevron menu — công thức gốc chỉ tính 24px padding — cộng
 * thêm gap giữa nhãn và icon sort.
 */
const HEADER_MENU_CHROME_PX = 30;

function withHeaderAwareColumnSizes<TData extends RowData>(
  columns: TableCoreOptions<TData>["columns"],
): TableCoreOptions<TData>["columns"] {
  return columns.map((column) => {
    const label =
      typeof column.header === "string"
        ? column.header
        : typeof column.meta?.label === "string"
          ? column.meta.label
          : "";
    if (!label) return column;

    const sortExtra =
      column.enableSorting === false ? 0 : gridHeaderSizing.sortIconPx;
    // Chevron menu (ghim/ẩn) chỉ xuất hiện khi cột cho phép — mặc định data
    // column đều có.
    const hasHeadMenu =
      column.enablePinning !== false || column.enableHiding !== false;
    const headerMin =
      minColumnSizeForHeader(label, gridHeaderSizing.minColumnPx, sortExtra) +
      (hasHeadMenu ? HEADER_MENU_CHROME_PX : 0);
    const nextMinSize = Math.max(column.minSize ?? 0, headerMin);
    const nextSize =
      column.size != null ? Math.max(column.size, headerMin) : column.size;

    if (nextMinSize === (column.minSize ?? 0) && nextSize === column.size) {
      return column;
    }
    return { ...column, minSize: nextMinSize, size: nextSize };
  });
}

const EXTRA_STATE_KEYS = [
  "density",
  "isFullScreen",
  "showColumnFilters",
  "showGlobalFilter",
  "showAlertBanner",
  "showSkeletons",
  "showProgressBars",
  "isLoading",
] as const satisfies readonly (keyof TableExtraState)[];

function pickExtraState(
  state: Partial<TableCoreState> | undefined,
): Partial<TableExtraState> | undefined {
  if (!state) return undefined;

  const picked: Partial<TableExtraState> = {};
  let found = false;
  for (const key of EXTRA_STATE_KEYS) {
    if (state[key] !== undefined) {
      // @ts-expect-error — key is a valid TableExtraState key by construction
      picked[key] = state[key];
      found = true;
    }
  }

  return found ? picked : undefined;
}

function pickTanstackState(
  state: Partial<TableCoreState> | undefined,
): Partial<TableState> | undefined {
  if (!state) return undefined;

  const rest = { ...state } as Record<string, unknown>;
  for (const key of EXTRA_STATE_KEYS) {
    delete rest[key];
  }

  return rest as Partial<TableState>;
}

function extractExtraState(extra: TableExtraStateHandle): TableExtraState {
  return {
    density: extra.density,
    isFullScreen: extra.isFullScreen,
    showColumnFilters: extra.showColumnFilters,
    showGlobalFilter: extra.showGlobalFilter,
    showAlertBanner: extra.showAlertBanner,
    showSkeletons: extra.showSkeletons,
    showProgressBars: extra.showProgressBars,
    isLoading: extra.isLoading,
  };
}
