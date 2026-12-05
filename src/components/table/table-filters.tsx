/**
 * `TableFilters` — **compat shim** của `AppDynamicFilters`.
 *
 * Bản gốc nằm ở `src/components/table/table-filters.tsx` và chỉ phục vụ cụm
 * bảng. Nay bộ lọc động dùng chung cho cả bảng, thẻ mobile và danh sách cuộn
 * vô hạn, nên implementation chuyển lên
 * `src/components/layout/app-dynamic-filters.tsx`.
 *
 * File này giữ lại **tên cũ** để không phải sửa call site:
 *
 *   - `TableFilters` → `AppDynamicFilters`
 *   - `useTableFilters` → `useAppDynamicFilters`
 *   - `TableFiltersLabels` → `AppDynamicFiltersLabels`
 *
 * Không có consumer nào đang gọi `TableFilters` (đã kiểm tra trước khi
 * chuyển), nhưng giữ shim vẫn rẻ hơn việc gỡ export khỏi barrel `table/`.
 */

export {
  AppDynamicFilters as TableFilters,
  useAppDynamicFilters as useTableFilters,
  type AppDynamicFiltersLabels as TableFiltersLabels,
  type AppDynamicFiltersProps as TableFiltersProps,
} from "@/components/layout/app-dynamic-filters"
