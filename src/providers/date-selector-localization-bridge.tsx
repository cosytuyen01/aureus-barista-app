import type { ReactNode } from "react";
import { useLocale } from "@/lib/i18n";
import {
  DateSelectorLocalizationProvider,
  dateSelectorLocalizationEn,
  dateSelectorLocalizationVi,
} from "@/lib/date-selector/localization";

const localizationByLocale = new Map([
  ["en", dateSelectorLocalizationEn],
  ["vi", dateSelectorLocalizationVi],
]);

/**
 * Nối ngôn ngữ của app vào cụm chọn khoảng ngày.
 *
 * Cụm `reui/date-selector` và `data-entry/app-date-ranges` cố ý không biết gì
 * về `@/lib/i18n` — đó là điều kiện để phát chúng qua registry cho project
 * khác. Đổi lại, app phải tự nói cho chúng biết đang dùng ngôn ngữ nào. Toàn
 * bộ phần nối nằm gọn trong file này.
 *
 * Đây là file THUỘC VỀ APP, không nằm trong phạm vi registry.
 */
export function DateSelectorLocalizationBridge({
  children,
}: {
  children: ReactNode;
}) {
  const locale = useLocale()
  const value = localizationByLocale.get(locale) ?? dateSelectorLocalizationVi;

  return (
    <DateSelectorLocalizationProvider value={value}>
      {children}
    </DateSelectorLocalizationProvider>
  );
}
