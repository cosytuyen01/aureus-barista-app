import { useMemo } from "react"

import type { BaseTableSettings } from "@/components/table/settings"
import {
  TABLE_PREFS_STORAGE_PREFIX,
  type TableColumnSpec,
  type TableSettingsKitOf,
} from "@/lib/table/table-settings-kit"

import { useTableSettings } from "./use-table-settings"
import { useTableSettingsHandlers } from "./use-table-settings-handlers"

/** Spec cột có khoá nhãn trong từ điển i18n của module. */
type LabeledColumnSpec = TableColumnSpec & { labelKey: string }

interface UseKitTableSettingsArgs<S extends LabeledColumnSpec> {
  /** Kit của bảng — khai ở cấp module để identity ổn định. */
  kit: TableSettingsKitOf<S>
  /**
   * Tenant đang đăng nhập; prefs lưu riêng từng tenant trên cùng trình duyệt.
   * Dự án không chia phạm vi bỏ trống — prefs dùng chung một khoá.
   */
  tenantId?: string | null
  /** Nhãn cột theo `labelKey` của spec (thường là một nhánh từ điển i18n). */
  labels: Record<S["labelKey"], string>
  /**
   * Tăng để ép migrate prefs cũ — tăng là xoá cấu hình cột người dùng đã lưu.
   * Cột bị gỡ không cần tăng: `reconcile` của kit tự lọc theo id.
   */
  version?: number
}

/**
 * Cấu hình cột của một bảng danh sách dựng từ kit (`createTableSettingsKit`):
 * prefs lưu theo tenant, ba callback kéo / ghim / ẩn cột cho `useTableCore` và
 * danh sách cột cho hộp "Cấu hình bảng".
 *
 * Chờ `settings.isHydrated` trước khi vẽ bảng để cấu hình đã lưu không nháy.
 */
export function useKitTableSettings<S extends LabeledColumnSpec>({
  kit,
  tenantId,
  labels,
  version = 1,
}: UseKitTableSettingsArgs<S>) {
  const settings = useTableSettings<BaseTableSettings>({
    tableId: kit.prefsKey(tenantId ?? null),
    version,
    defaultValue: kit.defaults,
    reconcile: kit.reconcile,
    storagePrefix: TABLE_PREFS_STORAGE_PREFIX,
  })
  const columnHandlers = useTableSettingsHandlers(settings, kit)
  const layoutColumns = useMemo(
    () => kit.layoutColumns((spec) => labels[spec.labelKey as S["labelKey"]]),
    [kit, labels]
  )

  return { settings, columnHandlers, layoutColumns }
}
