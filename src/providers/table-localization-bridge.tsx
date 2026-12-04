import type { ReactNode } from "react";

import { useLocale } from "@/lib/i18n/locale";
import {
  TableLocalizationProvider,
  fallbackTableLocalization,
  tableLocalizationByLocale,
} from "@/lib/table/localization";

/**
 * Nối ngôn ngữ của app vào cụm bảng.
 *
 * Cụm `data-table` / `table` cố ý không biết gì về `@/lib/i18n` — đó là điều
 * kiện để phát nó qua registry cho project khác. Đổi lại, app phải tự nói cho
 * bảng biết đang dùng ngôn ngữ nào. Toàn bộ phần nối nằm gọn trong file này.
 *
 * Đây là file THUỘC VỀ APP, không nằm trong phạm vi registry.
 */
export function TableLocalizationBridge({ children }: { children: ReactNode }) {
  const locale = useLocale();
  const value = tableLocalizationByLocale[locale] ?? fallbackTableLocalization;

  return (
    <TableLocalizationProvider value={value}>
      {children}
    </TableLocalizationProvider>
  );
}
