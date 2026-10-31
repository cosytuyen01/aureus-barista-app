"use client"

import { useCallback } from "react"
import type {
  ColumnPinningState,
  Updater,
  VisibilityState,
} from "@tanstack/react-table"

import type { BaseTableSettings } from "@/components/table/settings"

import type { TableSettingsHandle } from "./use-table-settings"

/** Phần chuyển đổi settings ↔ state TanStack mà handler cần (kit của bảng, hoặc hàm riêng). */
export interface TableSettingsMapping {
  filterSizing: (sizing: Record<string, number>) => Record<string, number>
  pinning: (settings: BaseTableSettings) => ColumnPinningState
  visibility: (settings: BaseTableSettings) => VisibilityState
  parsePinning: (
    state: ColumnPinningState
  ) => Pick<BaseTableSettings, "pinLeftColumns" | "pinRightColumns">
  parseVisibility: (
    state: VisibilityState
  ) => Pick<BaseTableSettings, "hiddenColumnIds">
}

/**
 * Ba callback kéo cột / ghim / ẩn cột của TanStack, ghi thẳng vào prefs của
 * bảng (`patchApplied`). `mapping` phải có identity ổn định (khai ở cấp module).
 */
export function useTableSettingsHandlers<TSettings extends BaseTableSettings>(
  settings: TableSettingsHandle<TSettings>,
  mapping: TableSettingsMapping
) {
  const onColumnSizingChange = useCallback(
    (updater: Updater<Record<string, number>>) => {
      const current = settings.applied.columnSizing
      const next = typeof updater === "function" ? updater(current) : updater
      settings.patchApplied({
        columnSizing: mapping.filterSizing(next),
      } as Partial<TSettings>)
    },
    [settings, mapping]
  )

  const onColumnPinningChange = useCallback(
    (updater: Updater<ColumnPinningState>) => {
      const current = mapping.pinning(settings.applied)
      const next = typeof updater === "function" ? updater(current) : updater
      settings.patchApplied(mapping.parsePinning(next) as Partial<TSettings>)
    },
    [settings, mapping]
  )

  const onColumnVisibilityChange = useCallback(
    (updater: Updater<VisibilityState>) => {
      const current = mapping.visibility(settings.applied)
      const next = typeof updater === "function" ? updater(current) : updater
      settings.patchApplied(mapping.parseVisibility(next) as Partial<TSettings>)
    },
    [settings, mapping]
  )

  return {
    onColumnSizingChange,
    onColumnPinningChange,
    onColumnVisibilityChange,
  }
}
