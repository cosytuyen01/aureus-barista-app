import type {
  TableLocalization,
  TableLocalizationOverrides,
} from "@/types/table";

import { fallbackTableLocalization } from "./by-locale";

export { fallbackTableLocalization, tableLocalizationByLocale } from "./by-locale";
export {
  TableLocalizationProvider,
  useTableLocalization,
  useTableLocalizationContext,
} from "./context";

export const defaultTableLocalization = fallbackTableLocalization;

/** Thay các `{placeholder}` trong chuỗi, ví dụ `filterByColumn`. */
export function formatLocalized(
  template: string,
  values: Record<string, string | number>,
) {
  return template.replace(/\{(\w+)\}/g, (match, key: string) =>
    key in values ? String(values[key]) : match,
  );
}

/**
 * Gộp override lên bản mặc định, đi sâu MỘT tầng vào từng nhóm.
 *
 * Phải sâu một tầng chứ không spread nông: `{ ...base, ...overrides }` với
 * `overrides = { density: { toggleDensity: "..." } }` sẽ thay nguyên nhóm
 * `density`, làm bốn khoá còn lại biến mất. Mất khoá không gây lỗi build —
 * nó render ra chuỗi rỗng — nên kiểu hỏng này rất khó thấy.
 *
 * Đúng một tầng là đủ: mọi nhóm trong `TableLocalization` đều là object phẳng
 * gồm chuỗi.
 */
export function resolveLocalization(
  ...sources: (TableLocalizationOverrides | undefined | null)[]
): TableLocalization {
  const merged = { ...defaultTableLocalization } as Record<string, unknown>;

  for (const source of sources) {
    if (!source) continue;
    for (const [group, value] of Object.entries(source)) {
      if (value === undefined) continue;
      const base = merged[group];
      merged[group] =
        typeof value === "object" && value !== null && typeof base === "object"
          ? { ...(base as object), ...value }
          : value;
    }
  }

  return merged as unknown as TableLocalization;
}
