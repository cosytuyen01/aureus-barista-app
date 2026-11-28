import type {
  BaseTableSettings,
  TableColumnLayoutOption,
} from "@/components/table/settings"
import { DISPLAY_COLUMN_IDS } from "@/types/table"

/**
 * Bộ hàm cấu hình cột cho một bảng danh sách: mặc định, đối chiếu prefs đã lưu,
 * chuyển settings ↔ state TanStack, khoá lưu theo tenant (template: `null` → `__self__`), map sort phía server.
 *
 * Mảng spec là nguồn duy nhất cho id / kích thước cột — cột trong bảng và cột
 * trong hộp "Cấu hình bảng" không lệch nhau được. Nhãn không nằm trong kit:
 * nơi gọi truyền vào (từ điển i18n hoặc nhãn trong spec).
 */

/** Prefix chung của prefs bảng trong localStorage — đổi là người dùng mất cấu hình đã lưu. */
export const TABLE_PREFS_STORAGE_PREFIX = "app:table-prefs"

export interface TableColumnSpec<Id extends string = string> {
  id: Id
  size: number
  minSize: number
  maxSize: number
  hiddenByDefault?: boolean
}

interface TableSettingsKitOptions<Id extends string> {
  /** Cột ghim trái mặc định. */
  pinLeft: readonly Id[]
  /** Khoá prefs thật là `${prefsKeyPrefix}:${tenantId}` — một trình duyệt hai tenant không đè nhau. */
  prefsKeyPrefix: string
  /** id cột → `sortBy` của API; cột không có ở đây không sort được phía server. */
  sortFields?: Partial<Record<Id, string>>
  /** Đưa `maxSize` của spec vào ColumnDef (chặn kéo cột rộng quá spec). */
  capMaxSize?: boolean
}

type ColumnPinningLike = { left?: string[]; right?: string[] }

export function createTableSettingsKit<S extends TableColumnSpec>(
  specs: readonly S[],
  options: TableSettingsKitOptions<S["id"]>
) {
  type Id = S["id"]
  const columnIds: readonly Id[] = specs.map((spec) => spec.id)
  const dataIds = new Set<string>(columnIds)
  const specById = new Map<string, S>(specs.map((spec) => [spec.id, spec]))
  const sortFields: Partial<Record<Id, string>> = options.sortFields ?? {}

  /** Nhãn ghi sẵn trong spec (`label`) khi nơi gọi không truyền nhãn i18n. */
  const specLabel = (spec: S) =>
    "label" in spec && typeof spec.label === "string" ? spec.label : spec.id

  const keepData = (ids: readonly string[] | undefined) =>
    (ids ?? []).filter((id) => dataIds.has(id))

  /** Bỏ id cột hệ thống (chọn/thao tác) — chỉ cột dữ liệu mới được lưu prefs. */
  const filterSizing = (sizing: Record<string, number>) =>
    Object.fromEntries(Object.entries(sizing).filter(([id]) => dataIds.has(id)))

  const defaults = (): BaseTableSettings => ({
    showMultiRowSelection: false,
    showSummaryFooter: false,
    enableInfiniteScroll: false,
    pinLeftColumns: [...options.pinLeft],
    pinRightColumns: [],
    hiddenColumnIds: specs
      .filter((spec) => spec.hiddenByDefault)
      .map((spec) => spec.id),
    columnOrder: [...columnIds],
    columnSizing: Object.fromEntries(specs.map((spec) => [spec.id, spec.size])),
  })

  /** Bỏ id đã lưu mà cột không còn, thêm cột mới phát sinh vào cuối. */
  const reconcile = (stored: BaseTableSettings): BaseTableSettings => {
    const order = keepData(stored.columnOrder)
    const known = new Set(order)
    return {
      ...defaults(),
      ...stored,
      enableInfiniteScroll: false,
      hiddenColumnIds: keepData(stored.hiddenColumnIds),
      pinLeftColumns: keepData(stored.pinLeftColumns),
      pinRightColumns: keepData(stored.pinRightColumns),
      columnOrder: [...order, ...columnIds.filter((id) => !known.has(id))],
      columnSizing: filterSizing(stored.columnSizing ?? {}),
    }
  }

  return {
    columnIds,
    defaults,
    reconcile,
    filterSizing,
    prefsKey: (tenantId: string | null) =>
      `${options.prefsKeyPrefix}:${tenantId ?? "__self__"}`,

    /** Metadata cột cho `ColumnDef` — header/size cùng nguồn với settings. */
    columnBase: (id: Id, labelOf: (spec: S) => string = specLabel) => {
      const spec = specById.get(id)
      if (!spec) throw new Error(`Column spec not found: ${id}`)
      return {
        id: spec.id,
        header: labelOf(spec),
        size: spec.size,
        minSize: spec.minSize,
        ...(options.capMaxSize ? { maxSize: spec.maxSize } : {}),
      }
    },
    layoutColumns: (
      labelOf: (spec: S) => string = specLabel
    ): TableColumnLayoutOption[] =>
      specs.map((spec) => ({
        id: spec.id,
        label: labelOf(spec),
        defaultSize: spec.size,
        minSize: spec.minSize,
        maxSize: spec.maxSize,
      })),

    sortFields,
    isSortable: (id: string | undefined) => id != null && id in sortFields,
    /** `sortBy` trên URL → id cột. */
    sortColumnOf: (sortBy: string): Id | undefined =>
      (Object.entries(sortFields) as [Id, string][]).find(
        ([, field]) => field === sortBy
      )?.[0],

    // Settings → state TanStack
    visibility: (settings: BaseTableSettings): Record<string, boolean> =>
      Object.fromEntries(settings.hiddenColumnIds.map((id) => [id, false])),
    sizing: (settings: BaseTableSettings) =>
      filterSizing(settings.columnSizing),
    order: (settings: BaseTableSettings): string[] => [
      DISPLAY_COLUMN_IDS.select,
      ...settings.columnOrder,
      DISPLAY_COLUMN_IDS.actions,
    ],
    pinning: (settings: BaseTableSettings) => ({
      left: [
        DISPLAY_COLUMN_IDS.select,
        ...settings.pinLeftColumns.filter(
          (id) => !settings.pinRightColumns.includes(id)
        ),
      ],
      right: [
        ...settings.pinRightColumns.filter(
          (id) => !settings.pinLeftColumns.includes(id)
        ),
        DISPLAY_COLUMN_IDS.actions,
      ],
    }),

    // State TanStack → settings
    parsePinning: (state: ColumnPinningLike) => ({
      pinLeftColumns: keepData(state.left),
      pinRightColumns: keepData(state.right),
    }),
    parseVisibility: (state: Record<string, boolean>) => ({
      hiddenColumnIds: Object.entries(state)
        .filter(([id, visible]) => !visible && dataIds.has(id))
        .map(([id]) => id),
    }),
  }
}

export type TableSettingsKit = ReturnType<typeof createTableSettingsKit>

/** Kit của một bảng cụ thể — giữ kiểu spec (id cột, `labelKey`…) của bảng đó. */
export type TableSettingsKitOf<S extends TableColumnSpec> = ReturnType<
  typeof createTableSettingsKit<S>
>
