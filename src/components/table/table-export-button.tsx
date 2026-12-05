/**
 * Nút xuất Excel đứng riêng trên toolbar.
 *
 * `<DataTableActionBar enableExport>` cũng xuất Excel, nhưng thanh đó chỉ nổi
 * lên khi có dòng được chọn — bảng nào tắt `enableRowSelection` thì không bao
 * giờ với tới được nút xuất. Component này lấp đúng chỗ đó: cùng gọi
 * `exportTableToExcel`, chỉ khác `onlySelected: false` nên xuất trọn những gì
 * bảng đang hiển thị (đúng cột đang hiện, đúng thứ tự cột — xem
 * `resolveExportColumns`).
 *
 * Dựng theo đúng khuôn `TableFullscreenToggle` (Tooltip + Button icon outline)
 * để cụm nút trên toolbar không lệch nhau.
 */

import type { RowData } from "@tanstack/react-table"
import * as React from "react"

import notify from "@/components/feedback/app-notify"
import { AppHugeIcon } from "@/components/general"
import { Button } from "@/components/ui/button"
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip"
import { exportTableToExcel } from "@/lib/table/export"
import type { TableCoreInstance } from "@/hooks/table/use-table-core"
import { useTableLocalization } from "@/lib/table/localization"

export interface TableExportButtonLabels {
  trigger: string
  failure: string
}

interface TableExportButtonProps<TData extends RowData> {
  table: TableCoreInstance<TData>
  /** Không kèm `.xlsx` — `exportTableToExcel` tự thêm. */
  filename?: string
  sheetName?: string
  disabled?: boolean
  /**
   * Override default từ `loc.actionBar.{export,exportFailed}`. Mặc định
   * lấy từ i18n dict nên caller không bắt buộc truyền.
   */
  labels?: Partial<TableExportButtonLabels>
}

export function TableExportButton<TData extends RowData>({
  table,
  filename,
  sheetName,
  disabled,
  labels,
}: TableExportButtonProps<TData>) {
  const loc = useTableLocalization(table)
  const ta = loc.actionBar
  const l = {
    trigger: labels?.trigger ?? ta.export,
    failure: labels?.failure ?? ta.exportFailed,
  }

  const [isExporting, setIsExporting] = React.useState(false)

  // `exceljs` nạp động nên lần bấm đầu tốn thêm một nhịp tải chunk — không có
  // cờ này thì nút im lìm vài trăm ms, người dùng bấm tiếp lần hai.
  const onExport = React.useCallback(async () => {
    setIsExporting(true)
    try {
      await exportTableToExcel(table, { filename, sheetName })
    } catch (error) {
      console.error(l.failure, error)
      notify.error({ title: l.failure })
    } finally {
      setIsExporting(false)
    }
  }, [table, filename, sheetName, l.failure])

  const isDisabled =
    disabled || isExporting || table.getRowModel().rows.length === 0

  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <Button
          aria-label={l.trigger}
          variant="outline"
          size="icon-lg"
          disabled={isDisabled}
          className="bg-card"
          onClick={() => void onExport()}
        >
          {isExporting ? (
            <AppHugeIcon icon="Loading03Icon" className="animate-spin" />
          ) : (
            <AppHugeIcon icon="Download01Icon" />
          )}
        </Button>
      </TooltipTrigger>
      <TooltipContent>{l.trigger}</TooltipContent>
    </Tooltip>
  )
}
