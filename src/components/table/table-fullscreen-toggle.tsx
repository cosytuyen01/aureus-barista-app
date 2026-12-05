import type { RowData } from "@tanstack/react-table"
import * as React from "react"

import AppHugeIcon from "@/components/general/app-huge-icon"
import { Button } from "@/components/ui/button"
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip"
import type { TableCoreInstance } from "@/hooks/table/use-table-core"
import { useTableLocalization } from "@/lib/table/localization"

export interface TableFullscreenToggleLabels {
  trigger: string
}

interface TableFullscreenToggleProps<TData extends RowData> {
  table: TableCoreInstance<TData>
  /**
   * Override default từ `loc.fullscreen.{trigger,exit}`. Mặc định lấy
   * từ i18n dict nên caller không bắt buộc truyền.
   */
  labels?: TableFullscreenToggleLabels
}

export function TableFullscreenToggle<TData extends RowData>({
  table,
  labels,
}: TableFullscreenToggleProps<TData>) {
  const { isFullScreen } = table.getState()
  const loc = useTableLocalization(table)
  const { setIsFullScreen } = table.extra
  const trigger = isFullScreen
    ? (labels?.trigger ?? loc.fullscreen.exit)
    : (labels?.trigger ?? loc.fullscreen.trigger)

  // Fullscreen locks page scroll; Escape is the conventional way out.
  React.useEffect(() => {
    if (!isFullScreen) return

    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = "hidden"

    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") setIsFullScreen(false)
    }
    document.addEventListener("keydown", onKeyDown)

    return () => {
      document.body.style.overflow = previousOverflow
      document.removeEventListener("keydown", onKeyDown)
    }
  }, [isFullScreen, setIsFullScreen])

  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <Button
          aria-label={trigger}
          aria-pressed={isFullScreen}
          variant="outline"
          size="icon-lg"
          className="bg-card"
          onClick={() => setIsFullScreen(!isFullScreen)}
        >
          {isFullScreen ? (
            <AppHugeIcon icon="Minimize01Icon" />
          ) : (
            <AppHugeIcon icon="Maximize01Icon" />
          )}
        </Button>
      </TooltipTrigger>
      <TooltipContent>{trigger}</TooltipContent>
    </Tooltip>
  )
}
