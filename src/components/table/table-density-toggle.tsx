import type { RowData } from "@tanstack/react-table"

import { AppHugeIcon } from "@/components/general"
import type { AppIconSource } from "@/components/general/app-huge-icon"
import { Button } from "@/components/ui/button"
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip"
import type { TableCoreInstance } from "@/hooks/table/use-table-core"
import { useTableLocalization } from "@/lib/table/localization"
import { getNextDensity } from "@/lib/table/style-utils"
import type { Density } from "@/types/table"

const densityIcons: Record<Density, AppIconSource> = {
  compact: "LayoutTwoRowIcon",
  comfortable: "LayoutThreeRowIcon",
  spacious: "LayoutTwoRowIcon",
}

export interface TableDensityToggleLabels {
  trigger: string
}

interface TableDensityToggleProps<TData extends RowData> {
  table: TableCoreInstance<TData>
  /**
   * Override default từ `loc.density.toggleDensity`. Không truyền thì lấy từ
   * localization của bảng nên caller không bắt buộc truyền.
   */
  labels?: TableDensityToggleLabels
}

/**
 * A real toggle, unlike the Landsoft/MRT setup where `!important` cell padding
 * made the same affordance a no-op.
 */
export function TableDensityToggle<TData extends RowData>({
  table,
  labels,
}: TableDensityToggleProps<TData>) {
  const { density } = table.getState()
  const loc = useTableLocalization(table)
  const Icon = densityIcons[density]
  const trigger = labels?.trigger ?? loc.density.toggleDensity

  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <Button
          aria-label={trigger}
          variant="outline"
          size="icon-lg"
          className="bg-card"
          onClick={() => table.extra.setDensity(getNextDensity(density))}
        >
          <AppHugeIcon icon={Icon} />
        </Button>
      </TooltipTrigger>
      <TooltipContent>{trigger}</TooltipContent>
    </Tooltip>
  )
}
