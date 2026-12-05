import type { RowData } from "@tanstack/react-table"

import { Button } from "@/components/ui/button"
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import type { TableCoreInstance } from "@/hooks/table/use-table-core"
import { gridPagination } from "@/lib/configs/admin-grid-tokens"
import { useTableLocalization } from "@/lib/table/localization"
import { cn } from "@/lib/utils"
import { ButtonApp } from "@/components/general"
import AppHugeIcon from "@/components/general/app-huge-icon"

/** Interpolate `{placeholder}` tokens in a localization template. */
function formatLocalized(
  template: string,
  values: Record<string, string | number>
): string {
  return template.replace(/\{(\w+)\}/g, (match, key: string) =>
    key in values ? String(values[key]) : match
  )
}

type PaginationItem = number | "ellipsis-start" | "ellipsis-end"

/**
 * Một class dùng cho CẢ nút số lẫn nút mũi tên — trước đây nút số ăn inline
 * style theo `gridSize.paginationItemSize` (22px, bo 4px) còn mũi tên là
 * `size-7` (28px, bo mặc định của Button), nhìn lệch hẳn nhau.
 *
 * 24px thay vì tái dùng token 22px: token đó dùng chung với bảng MUI/MRT cũ
 * (`use-admin-table.tsx`, `mui-admin-theme.ts`) nên đổi sẽ kéo theo màn khác;
 * và 24×24 là ngưỡng target size tối thiểu (WCAG 2.2 §2.5.8) — 22px là dưới
 * chuẩn.
 */
const PAGINATION_BUTTON_CLASS = "shrink-0 rounded-md p-0"

/**
 * Thuật toán thu gọn số trang kiểu MUI `usePagination` (parity
 * `paginationDisplayMode: "pages"` của AdminDataGrid): luôn giữ
 * `boundaryCount` trang ở hai đầu và `siblingCount` trang hai bên trang hiện
 * tại, phần còn lại gom thành "…".
 */
function getPaginationItems(
  pageIndex: number,
  pageCount: number,
  siblingCount: number,
  boundaryCount: number
): PaginationItem[] {
  if (pageCount <= 0) return []

  const page = pageIndex + 1 // 1-based
  const range = (from: number, to: number) =>
    Array.from({ length: to - from + 1 }, (_, i) => from + i)

  const startPages = range(1, Math.min(boundaryCount, pageCount))
  const endPages = range(
    Math.max(pageCount - boundaryCount + 1, boundaryCount + 1),
    pageCount
  )

  const siblingStart = Math.max(
    Math.min(
      page - siblingCount,
      pageCount - boundaryCount - siblingCount * 2 - 1
    ),
    boundaryCount + 2
  )
  const siblingEnd = Math.min(
    Math.max(page + siblingCount, boundaryCount + siblingCount * 2 + 2),
    endPages.length > 0 ? endPages[0] - 2 : pageCount - 1
  )

  const items: PaginationItem[] = [
    ...startPages,
    siblingStart > boundaryCount + 2
      ? "ellipsis-start"
      : boundaryCount + 1 < pageCount - boundaryCount
        ? boundaryCount + 1
        : null,
    ...range(siblingStart, siblingEnd),
    siblingEnd < pageCount - boundaryCount - 1
      ? "ellipsis-end"
      : pageCount - boundaryCount > boundaryCount
        ? pageCount - boundaryCount
        : null,
    ...endPages,
  ].filter((item): item is PaginationItem => item != null)

  return items
}

export interface DataTablePaginationLabels {
  rowsPerPage: string
  totalItems: string
  pageOf: string
  showingRange: string
  goToFirstPage: string
  goToLastPage: string
  goToNextPage: string
  goToPreviousPage: string
}

interface DataTablePaginationProps<
  TData extends RowData,
> extends React.ComponentProps<"div"> {
  table: TableCoreInstance<TData>
  pageSizeOptions?: number[]
  /**
   * Override defaults from `loc.pagination`. Không truyền thì lấy từ localization của bảng
   * nên caller không bắt buộc truyền.
   */
  labels?: Partial<DataTablePaginationLabels>
}

export function DataTablePagination<TData extends RowData>({
  table,
  pageSizeOptions,
  labels,
  className,
  ...props
}: DataTablePaginationProps<TData>) {
  const loc = useTableLocalization(table)
  const tp = loc.pagination
  const l = {
    rowsPerPage: labels?.rowsPerPage ?? tp.rowsPerPage,
    totalItems: labels?.totalItems ?? tp.totalItems,
    pageOf: labels?.pageOf ?? tp.pageOf,
    showingRange: labels?.showingRange ?? tp.showingRange,
    goToFirstPage: labels?.goToFirstPage ?? tp.goToFirstPage,
    goToLastPage: labels?.goToLastPage ?? tp.goToLastPage,
    goToNextPage: labels?.goToNextPage ?? tp.goToNextPage,
    goToPreviousPage: labels?.goToPreviousPage ?? tp.goToPreviousPage,
  }
  const pageSizes = pageSizeOptions ?? table.options.pageSizeOptions

  const { pageIndex, pageSize } = table.getState().pagination
  const pageCount = table.getPageCount()
  // `getRowCount()` trả về option `rowCount` nên ra tổng thật của server,
  // không phải số dòng của trang hiện tại. Số dòng đã chọn do action bar lo.
  const total = table.getRowCount()
  const from = total === 0 ? 0 : pageIndex * pageSize + 1
  const to = total === 0 ? 0 : Math.min((pageIndex + 1) * pageSize, total)

  // Format theo locale của bảng (vi-VN/en-US) — parity AdminPaginationTotalLabel.
  const fmt = (n: number) => n.toLocaleString(loc.dateLocale)
  const rangeLabel = formatLocalized(l.showingRange, {
    from: fmt(from),
    to: fmt(to),
    total: fmt(total),
  })

  const pageItems = getPaginationItems(
    pageIndex,
    pageCount,
    gridPagination.siblingCount,
    gridPagination.boundaryCount
  )

  return (
    <div
      className={cn(
        // `p-1 pt-0` cũ cho padding trên 0 / dưới 4px — hàng phân trang dính
        // sát mép bảng ở trên và lệch hẳn xuống dưới. Đối xứng lại.
        "flex w-full flex-col-reverse items-center justify-between gap-4 overflow-auto px-2 py-1.5 sm:flex-row sm:gap-8",
        className
      )}
      {...props}
    >
      <div className="flex-1 text-[length:var(--grid-font-size,12px)] leading-none whitespace-nowrap text-muted-foreground tabular-nums">
        {rangeLabel}
      </div>
      <div className="flex flex-col-reverse items-center gap-4 sm:flex-row sm:gap-6 lg:gap-8">
        <div className="flex items-center space-x-2">
          <p className="text-xs font-medium whitespace-nowrap">
            {l.rowsPerPage}
          </p>
          <Select
            value={`${table.getState().pagination.pageSize}`}
            onValueChange={(value) => {
              table.setPageSize(Number(value))
            }}
          >
            <SelectTrigger className="w-18">
              <SelectValue
                placeholder={table.getState().pagination.pageSize}
                className="text-sm"
              />
            </SelectTrigger>
            <SelectContent side="top">
              <SelectGroup>
                {pageSizes.map((size) => (
                  <SelectItem key={size} value={`${size}`}>
                    {size}
                  </SelectItem>
                ))}
              </SelectGroup>
            </SelectContent>
          </Select>
        </div>
        {/* Fallback text cho màn hẹp — nơi dãy số trang bị ẩn. */}
        <div className="flex items-center justify-center text-[length:var(--grid-font-size,12px)] leading-none font-medium tabular-nums md:hidden">
          {formatLocalized(l.pageOf, {
            page: fmt(pageIndex + 1),
            total: fmt(pageCount),
          })}
        </div>
        <div className="flex items-center gap-1">
          <ButtonApp
            aria-label={l.goToFirstPage}
            variant="outline"
            size="icon"
            className={cn("hidden lg:flex", PAGINATION_BUTTON_CLASS)}
            onClick={() => table.setPageIndex(0)}
            disabled={!table.getCanPreviousPage()}
          >
            <AppHugeIcon icon="ArrowLeftDoubleIcon" />
          </ButtonApp>
          <ButtonApp
            aria-label={l.goToPreviousPage}
            variant="outline"
            size="icon"
            className={PAGINATION_BUTTON_CLASS}
            onClick={() => table.previousPage()}
            disabled={!table.getCanPreviousPage()}
          >
            <AppHugeIcon icon="ArrowLeft01Icon" />
          </ButtonApp>
          {/* Dãy số trang — parity MUI Pagination của AdminDataGrid. */}
          <div className="hidden items-center gap-1 md:flex">
            {pageItems.map((item) =>
              typeof item === "number" ? (
                <ButtonApp
                  key={item}
                  variant={item === pageIndex + 1 ? "default" : "outline"}
                  size="icon"
                  aria-label={formatLocalized(l.pageOf, {
                    page: item,
                    total: pageCount,
                  })}
                  aria-current={item === pageIndex + 1 ? "page" : undefined}
                  className={cn(
                    PAGINATION_BUTTON_CLASS,
                    "text-[length:var(--grid-font-size,12px)] tabular-nums"
                  )}
                  onClick={() => table.setPageIndex(item - 1)}
                >
                  {fmt(item)}
                </ButtonApp>
              ) : (
                <span
                  key={item}
                  aria-hidden
                  className={cn(
                    PAGINATION_BUTTON_CLASS,
                    "flex items-center justify-center text-[length:var(--grid-font-size,12px)] text-muted-foreground"
                  )}
                >
                  …
                </span>
              )
            )}
          </div>
          <ButtonApp
            aria-label={l.goToNextPage}
            variant="outline"
            size="icon"
            className={PAGINATION_BUTTON_CLASS}
            onClick={() => table.nextPage()}
            disabled={!table.getCanNextPage()}
          >
            <AppHugeIcon icon="ArrowRight01Icon" />
          </ButtonApp>
          <ButtonApp
            aria-label={l.goToLastPage}
            variant="outline"
            size="icon"
            className={cn("hidden lg:flex", PAGINATION_BUTTON_CLASS)}
            onClick={() => table.setPageIndex(table.getPageCount() - 1)}
            disabled={!table.getCanNextPage()}
          >
            <AppHugeIcon icon="ArrowRightDoubleIcon" />
          </ButtonApp>
        </div>
      </div>
    </div>
  )
}
