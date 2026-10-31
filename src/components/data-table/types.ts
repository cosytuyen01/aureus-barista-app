import type { ColumnSort, Row, RowData } from "@tanstack/react-table";
import type { DataTableConfig } from "./config";

declare module "@tanstack/react-table" {
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  interface TableMeta<TData extends RowData> {
    queryKeys?: QueryKeys;
  }

  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  interface ColumnMeta<TData extends RowData, TValue> {
    label?: string;
    placeholder?: string;
    variant?: FilterVariant;
    options?: Option[];
    range?: [number, number];
    unit?: string;
    icon?: React.ComponentType<React.ComponentProps<"svg">>;
  }
}

export interface QueryKeys {
  page: string;
  perPage: string;
  sort: string;
  filters: string;
  joinOperator: string;
}

export interface Option {
  label: string;
  value: string;
  count?: number;
  icon?: React.ComponentType<React.ComponentProps<"svg">>;
}

export type FilterOperator = DataTableConfig["operators"][number];
export type FilterVariant = DataTableConfig["filterVariants"][number];
export type JoinOperator = DataTableConfig["joinOperators"][number];

export interface ExtendedColumnSort<TData> extends Omit<ColumnSort, "id"> {
  id: Extract<keyof TData, string>;
}

/**
 * Một dòng bộ lọc nâng cao. Khai bằng TypeScript thuần thay vì suy từ schema
 * zod ở `lib/parsers.ts` — schema đó chỉ cần khi đọc/ghi bộ lọc lên URL, ép
 * type phải suy từ nó kéo cả zod vào project chỉ muốn bảng state cục bộ.
 * `lib/parsers.ts` đối chiếu ngược lại type này để hai bên không lệch nhau.
 */
export interface FilterItemSchema {
  id: string;
  value: string | string[];
  variant: FilterVariant;
  operator: FilterOperator;
  filterId: string;
}

// eslint-disable-next-line @typescript-eslint/no-unused-vars
export interface ExtendedColumnFilter<TData> extends FilterItemSchema {
  id: string;
}

export interface DataTableRowAction<TData> {
  row: Row<TData>;
  variant: "update" | "delete";
}
