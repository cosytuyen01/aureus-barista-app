/**
 * Tầng 2 của ba tầng phân giải chuỗi hiển thị.
 *
 * Cố ý KHÔNG import gì từ `@/components/*` — file này nằm ở `lib/`, kéo ngược
 * lên tầng component sẽ tạo lại đúng kiểu phụ thuộc vòng vừa gỡ đi. Component
 * nào có sẵn `table` thì truyền vào; không có thì gọi rỗng để rơi xuống
 * context.
 */

import * as React from "react";

import type { TableLocalization } from "@/types/table";

// Lấy từ registry, không qua `./index` — index re-export file này nên đi vòng
// qua đó sẽ tạo phụ thuộc vòng.
import { fallbackTableLocalization } from "./by-locale";

const TableLocalizationContext = React.createContext<TableLocalization | null>(
  null,
);

export function TableLocalizationProvider({
  value,
  children,
}: {
  value: TableLocalization;
  children: React.ReactNode;
}) {
  return (
    <TableLocalizationContext.Provider value={value}>
      {children}
    </TableLocalizationContext.Provider>
  );
}

/**
 * Giá trị context thô, chưa gộp với mặc định — `null` khi không có provider.
 *
 * Dành cho `useTableCore`: nó cần biết context có hay không để xếp đúng thứ tự
 * gộp (mặc định → context → override của bảng). Component thường dùng
 * `useTableLocalization` để nhận object đã đầy đủ.
 */
export function useTableLocalizationContext(): TableLocalization | null {
  return React.useContext(TableLocalizationContext);
}

/**
 * Chỉ cần chạm tới `options.localization`, nên nhận bất kỳ thứ gì có `options`
 * thay vì buộc đúng `TableCoreInstance`.
 *
 * `options` để `unknown` là có chủ ý: khai đúng `{ localization?: ... }` sẽ
 * thành weak type, và một `Table<TData>` thuần của TanStack (không có trường
 * `localization`) sẽ bị TypeScript từ chối dù runtime hoàn toàn hợp lệ.
 */
type LocalizationCarrier = { options?: unknown };

/**
 * Thứ tự ưu tiên: `table.options.localization` → context → fallback (en nếu còn, không thì locale gốc).
 *
 * Bảng thắng context để một bảng lẻ đặt chuỗi riêng được mà không phải bọc
 * thêm provider quanh nó.
 */
export function useTableLocalization(
  table?: LocalizationCarrier | null,
): TableLocalization {
  const fromContext = React.useContext(TableLocalizationContext);
  const options = table?.options as
    | { localization?: TableLocalization }
    | undefined;
  return options?.localization ?? fromContext ?? fallbackTableLocalization;
}
