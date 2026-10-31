/**
 * Shape phân trang dùng chung cho mọi module.
 *
 * Quy ước: `pageNumber` là 1-based. Không dùng `pageIndex` 0-based —
 * một quy ước duy nhất để URL và payload không lệch nhau.
 */

export type PaginatedResult<T> = {
  items: T[];
  totalCount: number;
  pageNumber: number;
  pageSize: number;
  totalPages: number;
};

export type BaseListParams = {
  pageNumber: number;
  pageSize: number;
  searchKeyword?: string | null;
  isActive?: boolean | null;
};

export function toPaginatedResult<T>(
  items: T[],
  totalCount: number,
  params: Pick<BaseListParams, "pageNumber" | "pageSize">,
): PaginatedResult<T> {
  return {
    items,
    totalCount,
    pageNumber: params.pageNumber,
    pageSize: params.pageSize,
    totalPages: params.pageSize > 0 ? Math.ceil(totalCount / params.pageSize) : 0,
  };
}
