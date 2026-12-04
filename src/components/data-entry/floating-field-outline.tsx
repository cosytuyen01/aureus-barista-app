import type { ReactNode } from "react"

import { cn } from "@/lib/utils"

/**
 * Viền và focus ring đều mở khuyết theo chiều rộng nhãn, không tô nền label.
 * Khung cha giữ border trong suốt 1px: viền nằm ở -1px, ring 2px nằm ở -3px
 * để khớp mép ngoài của input, không tạo khe trắng quanh khung.
 * Dùng span để có thể đặt trực tiếp trong button mà vẫn đúng cấu trúc HTML.
 */
export function FloatingFieldOutline({
  label,
  className,
  notchClassName,
  ringClassName,
  insetClassName = "w-3",
  labelClassName = "text-xs font-normal",
}: {
  label: ReactNode
  className?: string
  notchClassName: string
  ringClassName?: string
  insetClassName?: string
  labelClassName?: string
}) {
  const segments = (ring: boolean) => (
    <>
      <span
        className={cn(
          "shrink-0 rounded-l-[inherit] border-y border-l border-inherit",
          insetClassName,
          ring && "box-content border-y-2 border-l-2"
        )}
      />
      <span
        className={cn(
          "max-w-0 min-w-0 overflow-hidden border-y border-inherit transition-[max-width] duration-150 motion-reduce:transition-none",
          ring && "border-y-2",
          labelClassName,
          notchClassName
        )}
      >
        <span className="invisible block truncate px-1 leading-normal">
          {label}
        </span>
      </span>
      <span
        className={cn(
          "min-w-4 flex-1 rounded-r-[inherit] border-y border-r border-inherit",
          ring && "border-y-2 border-r-2"
        )}
      />
    </>
  )

  return (
    <>
      <span
        aria-hidden="true"
        data-slot="floating-field-ring"
        className={cn(
          "pointer-events-none absolute -inset-[3px] flex rounded-[calc(var(--radius-lg)+2px)] border-ring/30 opacity-0 transition-opacity motion-reduce:transition-none",
          ringClassName
        )}
      >
        {segments(true)}
      </span>
      <span
        aria-hidden="true"
        data-slot="floating-field-outline"
        className={cn(
          "pointer-events-none absolute -inset-px flex rounded-[inherit] border-input/60",
          className
        )}
      >
        {segments(false)}
      </span>
    </>
  )
}
