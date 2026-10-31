import type { Column } from "@tanstack/react-table";
import {
  defaultDataTableOperators,
  getDataTableOperators,
} from "../config";
import type {
  ExtendedColumnFilter,
  FilterOperator,
  FilterVariant,
} from "../types";
import type { TableLocalization } from "@/types/table";

export function getColumnPinningStyle<TData>({
  column,
  withBorder = false,
}: {
  column: Column<TData>;
  withBorder?: boolean;
}): React.CSSProperties {
  const isPinned = column.getIsPinned();
  const isLastLeftPinnedColumn =
    isPinned === "left" && column.getIsLastColumn("left");
  const isFirstRightPinnedColumn =
    isPinned === "right" && column.getIsFirstColumn("right");

  return {
    boxShadow: withBorder
      ? isLastLeftPinnedColumn
        ? "-4px 0 4px -4px var(--border) inset"
        : isFirstRightPinnedColumn
          ? "4px 0 4px -4px var(--border) inset"
          : undefined
      : undefined,
    left: isPinned === "left" ? `${column.getStart("left")}px` : undefined,
    right: isPinned === "right" ? `${column.getAfter("right")}px` : undefined,
    opacity: isPinned ? 0.97 : 1,
    position: isPinned ? "sticky" : "relative",
    background: isPinned ? "var(--background)" : "var(--background)",
    width: column.getSize(),
    zIndex: isPinned ? 1 : undefined,
  };
}

/**
 * `loc` không bắt buộc để chỗ nào chỉ cần `value` (ví dụ
 * `getDefaultFilterOperator`) khỏi phải kéo localization vào. Chỗ nào render
 * nhãn ra màn hình thì phải truyền, không thì dropdown hiện tiếng Anh.
 */
export function getFilterOperators(
  filterVariant: FilterVariant,
  loc?: TableLocalization,
) {
  const config = loc ? getDataTableOperators(loc) : defaultDataTableOperators;
  const operatorMap: Record<
    FilterVariant,
    { label: string; value: FilterOperator }[]
  > = {
    text: config.textOperators,
    number: config.numericOperators,
    range: config.numericOperators,
    date: config.dateOperators,
    dateRange: config.dateOperators,
    boolean: config.booleanOperators,
    select: config.selectOperators,
    multiSelect: config.multiSelectOperators,
  };

  return operatorMap[filterVariant] ?? config.textOperators;
}

export function getDefaultFilterOperator(filterVariant: FilterVariant) {
  const operators = getFilterOperators(filterVariant);

  return operators[0]?.value ?? (filterVariant === "text" ? "iLike" : "eq");
}

export function getValidFilters<TData>(
  filters: ExtendedColumnFilter<TData>[],
): ExtendedColumnFilter<TData>[] {
  return filters.filter(
    (filter) =>
      filter.operator === "isEmpty" ||
      filter.operator === "isNotEmpty" ||
      (Array.isArray(filter.value)
        ? filter.value.length > 0
        : filter.value !== "" &&
          filter.value !== null &&
          filter.value !== undefined),
  );
}
