"use client";

import type { RowData } from "@tanstack/react-table";
import { Rows2, Rows3, Rows4 } from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import type { TableCoreInstance } from "@/hooks/table/use-table-core";
import { useTableLocalization } from "@/lib/table/localization";
import { getNextDensity } from "@/lib/table/style-utils";
import type { Density } from "@/types/table";

const densityIcons: Record<Density, typeof Rows2> = {
  compact: Rows4,
  comfortable: Rows3,
  spacious: Rows2,
};

export interface TableDensityToggleLabels {
  trigger: string;
}

interface TableDensityToggleProps<TData extends RowData> {
  table: TableCoreInstance<TData>;
  /**
   * Override default từ `loc.density.toggleDensity`. Không truyền thì lấy từ
   * localization của bảng nên caller không bắt buộc truyền.
   */
  labels?: TableDensityToggleLabels;
}

/**
 * Toggle thật sự đổi padding: class density của bảng có thể bị ghi đè bởi
 * `!important` nên phải áp trực tiếp lên ô.
 */
export function TableDensityToggle<TData extends RowData>({
  table,
  labels,
}: TableDensityToggleProps<TData>) {
  const { density } = table.getState();
  const loc = useTableLocalization(table);
  const Icon = densityIcons[density];
  const trigger = labels?.trigger ?? loc.density.toggleDensity;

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
          <Icon />
        </Button>
      </TooltipTrigger>
      <TooltipContent>{trigger}</TooltipContent>
    </Tooltip>
  );
}
