import type { RowData } from "@tanstack/react-table"

import { AppHugeIcon } from "@/components/general"
import { Button } from "@/components/ui/button"
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip"
import type { TableCoreInstance } from "@/hooks/table/use-table-core"
import { useTableLocalization } from "@/lib/table/localization"

export interface TableFilterToggleLabels {
  trigger: string
}

interface TableFilterToggleProps<TData extends RowData> {
  table: TableCoreInstance<TData>
  /**
   * Override default từ `loc.filter.showHideFilters`. Không truyền thì lấy từ
   * localization của bảng nên caller không bắt buộc truyền.
   */
  labels?: TableFilterToggleLabels
}

export function TableFilterToggle<TData extends RowData>({
  table,
  labels,
}: TableFilterToggleProps<TData>) {
  const { showColumnFilters } = table.getState()
  const loc = useTableLocalization(table)
  const trigger = labels?.trigger ?? loc.filter.showHideFilters

  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <Button
          aria-label={trigger}
          aria-pressed={showColumnFilters}
          variant="outline"
          size="icon"
          className="size-8"
          onClick={() => table.extra.setShowColumnFilters(!showColumnFilters)}
        >
          {showColumnFilters ? (
            <AppHugeIcon
              icon="FilterRemoveIcon"
              className="text-muted-foreground"
            />
          ) : (
            <AppHugeIcon icon="FilterIcon" className="text-muted-foreground" />
          )}
        </Button>
      </TooltipTrigger>
      <TooltipContent>{trigger}</TooltipContent>
    </Tooltip>
  )
}
