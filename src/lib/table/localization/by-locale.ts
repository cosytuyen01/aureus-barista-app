/**
 * Sinh bởi `.claude/skills/an-i18n/scripts/locales.py`. Đừng sửa tay.
 */
import type { TableLocalization } from "@/types/table";
import { tableLocalizationVi } from "./vi";
import { tableLocalizationEn } from "./en";

export const tableLocalizationByLocale: Record<string, TableLocalization> = {
  vi: tableLocalizationVi,
  en: tableLocalizationEn,
};

/** Tiếng Anh nếu còn file `en`, không thì locale gốc. Giữ hành vi bảng khi chưa có provider. */
export const fallbackTableLocalization = tableLocalizationByLocale.en;
