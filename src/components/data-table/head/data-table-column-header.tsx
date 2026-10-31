"use client";

/**
 * Header cell tự dựng cho cột khai `header: (ctx) => <DataTableColumnHeader />`
 * — dùng khi cần chỉnh riêng một cột thay vì để `DataTableHead` tự bọc bằng
 * `DataTableHeadMenu` (áp dụng cho header dạng chuỗi). Cùng ngôn ngữ thiết kế:
 * nút sắp xếp nằm cạnh tiêu đề, KHÔNG còn trong dropdown — bấm để cycle qua 3
 * trạng thái (chưa sắp xếp → tăng dần → giảm dần → chưa sắp xếp) qua
 * `column.toggleSorting()`, API này tự đảm bảo chỉ 1 cột được sort trong bảng.
 */

import type { Column } from "@tanstack/react-table";
import {
  ArrowDown,
  ArrowUp,
  ArrowUpDown,
  ChevronDown,
  EyeOff,
} from "lucide-react";

import {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { cn } from "@/lib/utils";

export interface DataTableColumnHeaderLabels {
  /** Tooltip khi cột CHƯA sắp xếp — gợi ý bấm sẽ sắp xếp tăng dần. */
  sortHint: string;
  /** Tooltip khi cột ĐANG sắp xếp tăng dần. */
  sortedAsc: string;
  /** Tooltip khi cột ĐANG sắp xếp giảm dần. */
  sortedDesc: string;
  hide: string;
}

interface DataTableColumnHeaderProps<TData, TValue> {
  column: Column<TData, TValue>;
  label: string;
  labels: DataTableColumnHeaderLabels;
  className?: string;
}

export function DataTableColumnHeader<TData, TValue>({
  column,
  label,
  labels,
  className,
}: DataTableColumnHeaderProps<TData, TValue>) {
  const canSort = column.getCanSort();
  const canHide = column.getCanHide();

  if (!canSort && !canHide) {
    return <div className={cn(className)}>{label}</div>;
  }

  const sorted = column.getIsSorted();
  const tooltip =
    sorted === "asc"
      ? labels.sortedAsc
      : sorted === "desc"
        ? labels.sortedDesc
        : labels.sortHint;

  return (
    <div className={cn("-ml-1.5 flex h-8 items-center gap-1", className)}>
      {canSort ? (
        <Tooltip>
          <TooltipTrigger asChild>
            <button
              type="button"
              onClick={() => column.toggleSorting()}
              className="flex min-w-0 items-center gap-1.5 rounded-md px-2 py-1.5 hover:bg-accent focus:outline-none focus-visible:ring-1 focus-visible:ring-ring [&_svg]:size-4 [&_svg]:shrink-0 [&_svg]:text-muted-foreground"
            >
              <span className="truncate">{label}</span>
              {sorted === "asc" ? (
                <ArrowUp className="text-foreground" />
              ) : sorted === "desc" ? (
                <ArrowDown className="text-foreground" />
              ) : (
                <ArrowUpDown className="opacity-40" />
              )}
            </button>
          </TooltipTrigger>
          <TooltipContent>{tooltip}</TooltipContent>
        </Tooltip>
      ) : (
        <span className="truncate px-2 py-1.5">{label}</span>
      )}

      {canHide && (
        <DropdownMenu>
          <DropdownMenuTrigger className="shrink-0 rounded-md p-1.5 hover:bg-accent focus:outline-none data-[state=open]:bg-accent [&_svg]:size-4 [&_svg]:text-muted-foreground">
            <ChevronDown />
          </DropdownMenuTrigger>
          <DropdownMenuContent align="start" className="w-28">
            <DropdownMenuCheckboxItem
              className="relative pr-8 pl-2 [&>span:first-child]:right-2 [&>span:first-child]:left-auto [&_svg]:text-muted-foreground"
              checked={!column.getIsVisible()}
              onClick={() => column.toggleVisibility(false)}
            >
              <EyeOff />
              {labels.hide}
            </DropdownMenuCheckboxItem>
          </DropdownMenuContent>
        </DropdownMenu>
      )}
    </div>
  );
}
