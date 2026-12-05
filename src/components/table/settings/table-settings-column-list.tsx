import * as React from "react"

import AppHugeIcon from "@/components/general/app-huge-icon"
import { Button } from "@/components/ui/button"
import { Sortable, SortableContent } from "@/components/ui/sortable"

import { TableSettingsColumnRow } from "./table-settings-column-row"
import type {
  BaseTableSettings,
  TableColumnLayoutOption,
  TableSettingsLabels,
} from "./table-settings-types"

interface TableSettingsColumnListProps {
  columns: TableColumnLayoutOption[]
  settings: BaseTableSettings
  labels: TableSettingsLabels
  onChange: (patch: Partial<BaseTableSettings>) => void
  onReset: () => void
  hasCustomLayout: boolean
}

export function TableSettingsColumnList({
  columns,
  settings,
  labels,
  onChange,
  onReset,
  hasCustomLayout,
}: TableSettingsColumnListProps) {
  const columnsById = React.useMemo(
    () => new Map(columns.map((column) => [column.id, column])),
    [columns]
  )

  // Render in the user's order, ignoring ids that no longer exist.
  const orderedColumns = React.useMemo(
    () =>
      settings.columnOrder
        .map((id) => columnsById.get(id))
        .filter((column): column is TableColumnLayoutOption => !!column),
    [columnsById, settings.columnOrder]
  )

  const onOrderChange = React.useCallback(
    (next: TableColumnLayoutOption[]) => {
      onChange({ columnOrder: next.map((column) => column.id) })
    },
    [onChange]
  )

  // Không tự sắp `pinLeftColumns`/`pinRightColumns` theo `columnOrder` ở đây
  // nữa — `useTableSettings` (patchDraft/patchApplied/apply) giờ tự làm việc
  // đó cho MỌI patch, kể cả patch không đến từ component này (vd dropdown
  // ghim ngay trên header cột, đi thẳng qua `column.pin()` của TanStack,
  // không qua sheet). Xem `normalizePinOrder` ở đó.
  const onPinChange = React.useCallback(
    (columnId: string, pinned: "left" | "right" | false) => {
      const pinLeftColumns = settings.pinLeftColumns.filter(
        (id) => id !== columnId
      )
      const pinRightColumns = settings.pinRightColumns.filter(
        (id) => id !== columnId
      )

      if (pinned === "left") {
        onChange({
          pinLeftColumns: [...pinLeftColumns, columnId],
          pinRightColumns,
        })
      } else if (pinned === "right") {
        onChange({
          pinLeftColumns,
          pinRightColumns: [...pinRightColumns, columnId],
        })
      } else {
        onChange({ pinLeftColumns, pinRightColumns })
      }
    },
    [onChange, settings.pinLeftColumns, settings.pinRightColumns]
  )

  const onVisibilityChange = React.useCallback(
    (columnId: string, visible: boolean) => {
      const hiddenColumnIds = visible
        ? settings.hiddenColumnIds.filter((id) => id !== columnId)
        : [...settings.hiddenColumnIds, columnId]
      onChange({ hiddenColumnIds })
    },
    [onChange, settings.hiddenColumnIds]
  )

  const onSizeChange = React.useCallback(
    (columnId: string, size: number) => {
      onChange({
        columnSizing: { ...settings.columnSizing, [columnId]: size },
      })
    },
    [onChange, settings.columnSizing]
  )

  return (
    <div className="flex flex-col gap-2">
      <div className="flex items-center justify-between">
        <p className="text-sm font-medium">{labels.columnLayout}</p>
        {hasCustomLayout && (
          <Button variant="ghost" className="h-7 text-xs" onClick={onReset}>
            <AppHugeIcon icon="RotateLeft01Icon" className="size-3.5" />
            {labels.resetColumnLayout}
          </Button>
        )}
      </div>

      <div className="grid grid-cols-[1.5rem_auto_1fr_4.5rem_2.6rem_2.6rem_2.6rem] items-center gap-2 px-2 text-2xs text-muted-foreground">
        <span>{labels.colOrder}</span>
        <span className="w-3.5" />
        <span>{labels.colName}</span>
        <span className="text-center">{labels.columnWidth}</span>
        <span
          className="-rotate-0 truncate text-center"
          title={labels.columnVisibility}
        >
          {labels.columnVisibility}
        </span>
        <span className="text-center" title={labels.pinLeft}>
          <AppHugeIcon
            icon="PinIcon"
            className="mr-1 inline size-3 rotate-90"
          />
          {labels.pinLeft}
        </span>
        <span className="text-center" title={labels.pinRight}>
          {labels.pinRight}
          <AppHugeIcon
            icon="PinIcon"
            className="ml-1 inline size-3 -rotate-90"
          />
        </span>
      </div>

      <Sortable
        value={orderedColumns}
        onValueChange={onOrderChange}
        getItemValue={(column) => column.id}
        orientation="vertical"
      >
        <SortableContent asChild>
          <div className="flex flex-col gap-1">
            {orderedColumns.map((column, index) => (
              <TableSettingsColumnRow
                key={column.id}
                index={index}
                column={column}
                labels={labels}
                size={settings.columnSizing[column.id] ?? column.defaultSize}
                isVisible={!settings.hiddenColumnIds.includes(column.id)}
                pinned={
                  settings.pinLeftColumns.includes(column.id)
                    ? "left"
                    : settings.pinRightColumns.includes(column.id)
                      ? "right"
                      : false
                }
                onSizeChange={(size) => onSizeChange(column.id, size)}
                onVisibilityChange={(visible) =>
                  onVisibilityChange(column.id, visible)
                }
                onPinChange={(pinned) => onPinChange(column.id, pinned)}
              />
            ))}
          </div>
        </SortableContent>
      </Sortable>
    </div>
  )
}
