/**
 * Phần của DataTable đồng bộ trạng thái lên URL.
 *
 * Tách khỏi `index.ts` vì mọi thứ ở đây kéo theo `nuqs` và `zod`. `nuqs` còn
 * đòi một adapter bọc app (`nuqs/adapters/next/app` ở repo này, mount tại
 * `src/app/providers.tsx`) — để chung barrel thì chỉ
 * cần `import { DataTable } from "@/components/data-table"` là buộc phải cài
 * và cấu hình nuqs, kể cả khi chỉ muốn một bảng state cục bộ.
 *
 *   import { DataTable } from "@/components/data-table"               // không nuqs
 *   import { useDataTable } from "@/components/data-table/url-state"  // có nuqs
 */
export { useDataTable } from "./hooks/use-data-table";
export { getFiltersStateParser, getSortingStateParser } from "./lib/parsers";
export { DataTableFilterList } from "./menus/data-table-filter-list";
export { DataTableFilterMenu } from "./menus/data-table-filter-menu";
