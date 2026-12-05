// ─── Localization ────────────────────────────────────────────────────────────
// User-facing strings từ `TableLocalization` (@/types/table, xem
// `@/lib/table/localization`) — cụm bảng không đọc dict của app.
// Key sections tương ứng với exports trong file này:
//
//   filters        → TableFilters
//   settings       → TableSettings
//   excelActions   → TableExcelActions
//   density        → TableDensityToggle
//   column         → TableColumnVisibilityMenu
//   fullscreen     → TableFullscreenToggle
//   actionBar      → TableExportButton (export, exportFailed)
//   display        → TableEmptyState (noRecordsToDisplay)

export {
  DEFAULT_EXCEL_ACCEPT,
  DEFAULT_EXCEL_MAX_BYTES,
  TableExcelActions,
} from "./excel"
export type { TableExcelActionsLabels, TableExcelActionsProps } from "./excel"
export { TableColumnVisibilityMenu } from "./table-column-visibility-menu"
export { TableDensityToggle } from "./table-density-toggle"
export { TableEmptyState } from "./table-empty-state"
export {
  TableExportButton,
  type TableExportButtonLabels,
} from "./table-export-button"
export { TableFilterToggle } from "./table-filter-toggle"
// Compat shim — implementation thật ở `@/components/layout/app-dynamic-filters`.
export {
  TableFilters,
  type TableFiltersLabels,
  type TableFiltersProps,
  useTableFilters,
} from "./table-filters"
export {
  AppDynamicFilters,
  type AppDynamicFiltersLabels,
  type AppDynamicFiltersProps,
  useAppDynamicFilters,
} from "@/components/layout/app-dynamic-filters"
export { TableFullscreenToggle } from "./table-fullscreen-toggle"
export { TableGlobalFilterInput } from "./table-global-filter-input"
export { TableProgressBar } from "./table-progress-bar"
export {
  TableProvider,
  useOptionalTableContext,
  useTableContext,
} from "./table-provider"
export { getTableSelectColumn } from "./table-select-column"
export { TableToolbarInternalButtons } from "./table-toolbar-internal-buttons"
