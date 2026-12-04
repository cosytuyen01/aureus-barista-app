import type { ReactNode } from "react"

import { AppTooltip } from "@/components/data-display/app-tooltip"
import { m } from "@/lib/i18n"
import { cn } from "@/lib/utils"

export interface FormReadonlyFieldProps {
  label: ReactNode
  value: ReactNode
  description?: ReactNode
  className?: string
}

/**
 * Ô form chỉ hiển thị: dùng cho giá trị không sửa được (chủ sở hữu, mã đã cấp).
 * Chỉ nhận giá trị trình bày — không đăng ký RHF, không tự gọi API, không tự
 * dịch giá trị. Caller quyết định nội dung khi đang tải/lỗi/không có dữ liệu.
 */
export function FormReadonlyField({
  label,
  value,
  description,
  className,
}: FormReadonlyFieldProps) {
  const empty =
    value === null || value === undefined || value === "" ? "—" : value

  return (
    <dl className={cn("min-w-0 space-y-2", className)}>
      <dt className="text-sm font-semibold">{label}</dt>
      {/*
        Viền + bo góc khớp ô nhập (`rounded-md border border-input`) để form
        control bị khoá — giá trị vẫn đọc được và bôi chọn được.
      */}
      <AppTooltip text={m["common.readonlyFieldHint"]()}>
        <dd
          tabIndex={0}
          className="m-0 min-h-9 rounded-md border border-dashed border-primary/60 bg-muted/30 px-3 py-2 text-sm break-words whitespace-pre-wrap text-foreground select-text focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
        >
          {empty}
          {description ? (
            <p className="mt-1 text-xs text-muted-foreground">{description}</p>
          ) : null}
        </dd>
      </AppTooltip>
    </dl>
  )
}

export default FormReadonlyField
