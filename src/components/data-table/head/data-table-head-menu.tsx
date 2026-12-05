/**
 * Nội dung ô header: nút sắp xếp cạnh tiêu đề + dropdown ghim/ẩn (nếu có).
 *
 * Sort KHÔNG còn nằm trong dropdown — bấm trực tiếp vào label/icon để đổi
 * trạng thái, không cần mở menu. `column.toggleSorting()` (API gốc của
 * TanStack, gọi KHÔNG kèm `multi`) đã tự đảm bảo đúng 1 cột được sort trong
 * bảng: bấm cột khác sẽ THAY THẾ toàn bộ `sorting` thay vì cộng dồn, và tự
 * cycle qua 3 trạng thái chưa sắp xếp → tăng dần → giảm dần → chưa sắp xếp.
 *
 * Ghim/ẩn cột (nếu cột cho phép) vẫn nằm trong dropdown riêng, mở bằng icon
 * chevron — y hệt hành vi cũ, chỉ bỏ 2 mục sắp xếp ra khỏi nội dung dropdown.
 *
 * `DropdownMenuItem` ở đây là Radix UI nên dùng `onSelect` (tự bắt cả click
 * lẫn keyboard). Bản Landsoft-One dùng Base UI và phải đổi sang `onClick` —
 * đừng đồng bộ ngược chỗ này khi so hai repo.
 */

import type { Header, RowData, Table } from "@tanstack/react-table"

import AppHugeIcon from "@/components/general/app-huge-icon"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip"
import { formatLocalized } from "@/lib/table/localization"
import { getDensityHeadMenuInsetClass } from "@/lib/table/style-utils"
import { cn } from "@/lib/utils"
import type { Density } from "@/types/table"

export interface DataTableHeadMenuLabels {
  /** Nhận `{column}` — xem `TableLocalization.sort`. */
  sortColumnHint: string
  sortedColumnAsc: string
  sortedColumnDesc: string
  pinToLeft: string
  pinToRight: string
  unpin: string
  hideColumn: string
}

interface DataTableHeadMenuProps<TData extends RowData> {
  header: Header<TData, unknown>
  table: Table<TData>
  label: string
  labels: DataTableHeadMenuLabels
  density: Density
}

export function DataTableHeadMenu<TData extends RowData>({
  header,
  table,
  label,
  labels,
  density,
}: DataTableHeadMenuProps<TData>) {
  const column = header.column
  const isResizing = table.getState().columnSizingInfo.isResizingColumn

  const pinned = column.getIsPinned()
  const isPinnedLeft = pinned === "left"
  const isPinnedRight = pinned === "right"

  const canSort = column.getCanSort()
  const canPin = column.getCanPin()
  const canHide = column.getCanHide()

  if (!canSort && !canPin && !canHide) {
    return (
      <span data-slot="table-head-label" className="truncate">
        {label}
      </span>
    )
  }

  const sorted = column.getIsSorted()
  const sortTooltip = formatLocalized(
    sorted === "asc"
      ? labels.sortedColumnAsc
      : sorted === "desc"
        ? labels.sortedColumnDesc
        : labels.sortColumnHint,
    { column: label }
  )

  return (
    <div
      data-slot="table-head-menu-trigger"
      className={cn(
        // Tiêu đề header CĂN GIỮA (quy ước chung): nhãn + icon sort là một
        // nhóm co theo nội dung, nằm giữa ô. Chevron menu là chrome — treo
        // absolute mép phải để không làm lệch tâm.
        "absolute inset-0 flex items-center justify-center gap-1",
        getDensityHeadMenuInsetClass(density),
        // Có chevron thì chừa đều hai bên 24px (chevron 16px + lề): padding
        // ĐỐI XỨNG để nhãn giữ đúng tâm, đồng thời nhãn dài truncate trước
        // khi chạm vùng chevron thay vì bị chevron đè lên.
        (canPin || canHide) && "px-6",
        // Đang kéo resize thì chặn mọi click trong ô, tránh mở menu/đổi sort
        // ngoài ý muốn.
        isResizing && "pointer-events-none"
      )}
    >
      {canSort ? (
        <Tooltip>
          <TooltipTrigger asChild>
            <button
              type="button"
              onClick={() => column.toggleSorting()}
              className="flex max-w-full min-w-0 items-center justify-center gap-1.5 text-center text-[14px] leading-[1.25] font-semibold hover:text-foreground focus-visible:outline-none [&_svg]:size-3 [&_svg]:shrink-0"
            >
              <span data-slot="table-head-label" className="truncate">
                {label}
              </span>
              {sorted === "asc" ? (
                <AppHugeIcon icon="ArrowUp01Icon" className="text-foreground" />
              ) : sorted === "desc" ? (
                <AppHugeIcon
                  icon="ArrowDown01Icon"
                  className="text-foreground"
                />
              ) : (
                <AppHugeIcon
                  icon="ArrowUpDownIcon"
                  className="text-muted-foreground/40"
                />
              )}
            </button>
          </TooltipTrigger>
          <TooltipContent>{sortTooltip}</TooltipContent>
        </Tooltip>
      ) : (
        <span
          data-slot="table-head-label"
          className="max-w-full min-w-0 truncate text-center"
        >
          {label}
        </span>
      )}

      {(canPin || canHide) && (
        <DropdownMenu modal={false}>
          <DropdownMenuTrigger className="absolute top-1/2 right-1 shrink-0 -translate-y-1/2 rounded p-0.5 text-muted-foreground hover:bg-accent/60 focus:outline-none data-popup-open:bg-accent/60 [&_svg]:size-3">
            <AppHugeIcon icon="ChevronDownIcon" />
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" sideOffset={0} className="w-52">
            {canPin && (
              <>
                <DropdownMenuItem
                  className="[&_svg]:text-muted-foreground"
                  onSelect={() => column.pin(isPinnedLeft ? false : "left")}
                >
                  {isPinnedLeft ? (
                    <AppHugeIcon icon="PinOffIcon" />
                  ) : (
                    <AppHugeIcon icon="PinIcon" />
                  )}
                  {isPinnedLeft ? labels.unpin : labels.pinToLeft}
                </DropdownMenuItem>
                <DropdownMenuItem
                  className="[&_svg]:text-muted-foreground"
                  onSelect={() => column.pin(isPinnedRight ? false : "right")}
                >
                  {isPinnedRight ? (
                    <AppHugeIcon icon="PinOffIcon" />
                  ) : (
                    <AppHugeIcon icon="PinIcon" />
                  )}
                  {isPinnedRight ? labels.unpin : labels.pinToRight}
                </DropdownMenuItem>
              </>
            )}

            {canHide && (
              <>
                {canPin && <DropdownMenuSeparator />}
                <DropdownMenuItem
                  className="[&_svg]:text-muted-foreground"
                  onSelect={() => column.toggleVisibility(false)}
                >
                  <AppHugeIcon icon="EyeOffIcon" />
                  {labels.hideColumn}
                </DropdownMenuItem>
              </>
            )}
          </DropdownMenuContent>
        </DropdownMenu>
      )}
    </div>
  )
}
