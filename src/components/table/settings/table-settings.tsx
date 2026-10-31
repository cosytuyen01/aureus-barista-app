"use client"

/**
 * Toolbar entry point for the settings sheet — trigger plus sheet, so a screen
 * mounts one component.
 *
 * Không truyền `labels` thì tự lấy từ localization của bảng.
 */

import { SlidersHorizontal } from "lucide-react"
import * as React from "react"

import { Button } from "@/components/ui/button"
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip"
import type { TableSettingsHandle } from "@/hooks/table/use-table-settings"
import { useTableLocalization } from "@/lib/table/localization"

import { TableSettingsSheet } from "./table-settings-sheet"
import {
  type BaseTableSettings,
  type TableColumnLayoutOption,
  type TableSettingsLabels,
} from "./table-settings-types"
import { ButtonApp } from "@/components/general"

interface TableSettingsProps<TSettings extends BaseTableSettings> {
  settings: TableSettingsHandle<TSettings>
  columns: TableColumnLayoutOption[]
  defaults: () => TSettings
  /** Không truyền thì lấy từ localization của bảng. */
  labels?: TableSettingsLabels
  disabled?: boolean
  /**
   * Công tắc mục "Hành vi" — mặc định ẩn hết, bật cái nào thì màn hình phải
   * đấu dây cờ tương ứng vào bảng. Không bật cái nào thì mục "Hành vi" không
   * hiện. Xem `TableSettingsSheet`.
   */
  showMultiRowSelectionSwitch?: boolean
  showSummaryFooterSwitch?: boolean
  showInfiniteScrollSwitch?: boolean
  onBeforeApply?: (draft: TSettings, applied: TSettings) => void
}

export function TableSettings<TSettings extends BaseTableSettings>({
  settings,
  columns,
  defaults,
  labels: labelsProp,
  disabled,
  showMultiRowSelectionSwitch,
  showSummaryFooterSwitch,
  showInfiniteScrollSwitch,
  onBeforeApply,
}: TableSettingsProps<TSettings>) {
  const loc = useTableLocalization()
  const labels = labelsProp ?? loc.settings
  const [open, setOpen] = React.useState(false)

  return (
    <>
      <Tooltip>
        <TooltipTrigger asChild>
          <ButtonApp
            aria-label={labels.trigger}
            variant="outline"
            size="icon-lg"
            className="bg-card"
            disabled={disabled}
            onClick={() => setOpen(true)}
          >
            <SlidersHorizontal />
          </ButtonApp>
        </TooltipTrigger>
        <TooltipContent>{labels.trigger}</TooltipContent>
      </Tooltip>

      <TableSettingsSheet
        open={open}
        onOpenChange={setOpen}
        settings={settings}
        columns={columns}
        labels={labels}
        defaults={defaults}
        showMultiRowSelectionSwitch={showMultiRowSelectionSwitch}
        showSummaryFooterSwitch={showSummaryFooterSwitch}
        showInfiniteScrollSwitch={showInfiniteScrollSwitch}
        onBeforeApply={onBeforeApply}
      />
    </>
  )
}
