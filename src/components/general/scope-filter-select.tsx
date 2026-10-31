"use client"

/**
 * Bộ lọc phạm vi trên thanh thao tác — "Tất cả" cho tới khi người dùng chọn.
 *
 * Danh sách lựa chọn chỉ tải khi select được mở lần đầu (`onOpenChange` bật
 * `enabled` của query bên ngoài). Màn danh sách vì thế chỉ tốn đúng một lượt
 * gọi cho bảng, thay vì kéo theo một lượt nữa chỉ để vẽ chỗ lọc chưa ai chạm.
 */

import { useState } from "react"

import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Skeleton } from "@/components/ui/skeleton"

export type ScopeFilterOption = { id: string; name: string }

const ALL = "__all__"

interface ScopeFilterSelectProps {
  value: string | null
  onChange: (value: string | null) => void
  options: ScopeFilterOption[]
  /** Bật khi select mở lần đầu — nơi gọi dùng nó làm `enabled` cho query. */
  onFirstOpen?: () => void
  isLoading?: boolean
  placeholder: string
  allLabel: string
  disabled?: boolean
  className?: string
}

export function ScopeFilterSelect({
  value,
  onChange,
  options,
  onFirstOpen,
  isLoading = false,
  placeholder,
  allLabel,
  disabled = false,
  className,
}: ScopeFilterSelectProps) {
  const [hasOpened, setHasOpened] = useState(false)

  // Giá trị đang chọn có thể chưa nằm trong `options` (deep-link mở thẳng vào
  // màn, danh sách chưa tải). Vẫn phải render được nhãn thay vì rơi về rỗng.
  const selected = options.find((o) => o.id === value)

  return (
    <Select
      value={value ?? ALL}
      disabled={disabled}
      onValueChange={(next) => onChange(next === ALL ? null : next)}
      onOpenChange={(open) => {
        if (open && !hasOpened) {
          setHasOpened(true)
          onFirstOpen?.()
        }
      }}
    >
      <SelectTrigger
        size="sm"
        className={className ?? "h-8 w-[190px] rounded-md text-sm"}
        aria-label={placeholder}
      >
        <SelectValue placeholder={placeholder}>
          {value == null ? allLabel : (selected?.name ?? placeholder)}
        </SelectValue>
      </SelectTrigger>

      <SelectContent>
        <SelectItem value={ALL}>{allLabel}</SelectItem>

        {isLoading && options.length === 0 ? (
          <div className="px-2 py-1.5">
            <Skeleton className="h-4 w-32" />
          </div>
        ) : (
          options.map((o) => (
            <SelectItem key={o.id} value={o.id}>
              {o.name}
            </SelectItem>
          ))
        )}
      </SelectContent>
    </Select>
  )
}
