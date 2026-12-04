import { fallbackTableLocalization } from "@/lib/table/localization/by-locale";
import type { TableLocalization } from "@/types/table";

/**
 * Phần cấu hình KHÔNG có chuỗi hiển thị.
 *
 * Tách riêng vì ba mảng này nuôi type (`FilterOperator`, `FilterVariant`,
 * `JoinOperator`) và schema zod trong `lib/parsers.ts` — chúng phải là literal
 * `as const` ở tầng module, không thể nằm trong một hàm nhận tham số.
 */
export const dataTableConfig = {
  filterVariants: [
    "text",
    "number",
    "range",
    "date",
    "dateRange",
    "boolean",
    "select",
    "multiSelect",
  ] as const,
  operators: [
    "iLike",
    "notILike",
    "eq",
    "ne",
    "inArray",
    "notInArray",
    "isEmpty",
    "isNotEmpty",
    "lt",
    "lte",
    "gt",
    "gte",
    "isBetween",
    "isRelativeToToday",
  ] as const,
  joinOperators: ["and", "or"] as const,
};

export type DataTableConfig = typeof dataTableConfig;

/**
 * Danh sách toán tử kèm nhãn, dựng theo ngôn ngữ đang dùng.
 *
 * Trước đây đây là hằng số với 40 nhãn tiếng Anh cứng, nên dropdown toán tử
 * vẫn hiện tiếng Anh giữa một giao diện tiếng Việt. Cùng một mã toán tử đọc
 * khác nhau tuỳ kiểu dữ liệu — `lt` là "nhỏ hơn" với số nhưng "trước ngày" với
 * ngày — nên nhãn tra theo ngữ nghĩa chứ không theo mã.
 */
export function getDataTableOperators(loc: TableLocalization) {
  const o = loc.operators;

  return {
    textOperators: [
      { label: o.contains, value: "iLike" as const },
      { label: o.doesNotContain, value: "notILike" as const },
      { label: o.is, value: "eq" as const },
      { label: o.isNot, value: "ne" as const },
      { label: o.isEmpty, value: "isEmpty" as const },
      { label: o.isNotEmpty, value: "isNotEmpty" as const },
    ],
    numericOperators: [
      { label: o.is, value: "eq" as const },
      { label: o.isNot, value: "ne" as const },
      { label: o.lessThan, value: "lt" as const },
      { label: o.lessThanOrEqual, value: "lte" as const },
      { label: o.greaterThan, value: "gt" as const },
      { label: o.greaterThanOrEqual, value: "gte" as const },
      { label: o.isBetween, value: "isBetween" as const },
      { label: o.isEmpty, value: "isEmpty" as const },
      { label: o.isNotEmpty, value: "isNotEmpty" as const },
    ],
    dateOperators: [
      { label: o.is, value: "eq" as const },
      { label: o.isNot, value: "ne" as const },
      { label: o.before, value: "lt" as const },
      { label: o.after, value: "gt" as const },
      { label: o.onOrBefore, value: "lte" as const },
      { label: o.onOrAfter, value: "gte" as const },
      { label: o.isBetween, value: "isBetween" as const },
      { label: o.isRelativeToToday, value: "isRelativeToToday" as const },
      { label: o.isEmpty, value: "isEmpty" as const },
      { label: o.isNotEmpty, value: "isNotEmpty" as const },
    ],
    selectOperators: [
      { label: o.is, value: "eq" as const },
      { label: o.isNot, value: "ne" as const },
      { label: o.isEmpty, value: "isEmpty" as const },
      { label: o.isNotEmpty, value: "isNotEmpty" as const },
    ],
    multiSelectOperators: [
      { label: o.hasAnyOf, value: "inArray" as const },
      { label: o.hasNoneOf, value: "notInArray" as const },
      { label: o.isEmpty, value: "isEmpty" as const },
      { label: o.isNotEmpty, value: "isNotEmpty" as const },
    ],
    booleanOperators: [
      { label: o.is, value: "eq" as const },
      { label: o.isNot, value: "ne" as const },
    ],
    sortOrders: [
      { label: loc.column.asc, value: "asc" as const },
      { label: loc.column.desc, value: "desc" as const },
    ],
  };
}

export type DataTableOperators = ReturnType<typeof getDataTableOperators>;

/**
 * Bản fallback dựng sẵn, cho nơi gọi không tiện lấy localization (helper
 * thuần, không phải component). Nơi nào render ra màn hình thì nên truyền
 * localization thật vào `getDataTableOperators`.
 */
export const defaultDataTableOperators = getDataTableOperators(
  fallbackTableLocalization,
);
