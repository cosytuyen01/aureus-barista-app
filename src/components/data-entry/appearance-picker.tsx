import { messageTree } from "@/lib/i18n"
import { memo } from "react"
import AppHugeIcon from "@/components/general/app-huge-icon"
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip"
import { cn } from "@/lib/utils"
import { BRAND_COLORS, SIDEBAR_STYLES } from "@/config/appearance"
import { useAppearanceStore } from "@/store/appearance-store"

/**
 * Ô xem trước kiểu sidebar.
 *
 * Không tô màu tay trong TSX — đặt `data-sidebar-style` ngay trên chính ô
 * xem trước để CSS trong `globals.css` tự áp đúng token, một nguồn màu duy
 * nhất giữa preview và sidebar thật. `data-sidebar-preview` là kênh riêng cho
 * những thứ chỉ preview mới cần (nền gradient, độ nổi của chấm).
 */
function SidebarStyleSwatch({
  style,
}: {
  style: (typeof SIDEBAR_STYLES)[number]
}) {
  return (
    <span
      data-sidebar-style={style}
      data-sidebar-preview={style}
      className="relative block h-8 w-11 shrink-0 overflow-hidden rounded-md border border-border bg-sidebar"
    >
      {/* Viền mờ giữ ranh giới màu active rõ trên mọi nền preview. */}
      <span className="absolute bottom-1.5 left-1.5 h-1.5 w-4 rounded-full bg-sidebar-primary ring-1 ring-black/10" />
    </span>
  )
}

export const SidebarStylePicker = memo(function SidebarStylePicker() {
  const sidebarStyle = useAppearanceStore((s) => s.sidebarStyle)
  const setSidebarStyle = useAppearanceStore((s) => s.setSidebarStyle)

  return (
    <div className="flex flex-wrap gap-1.5 p-1">
      {SIDEBAR_STYLES.map((style) => {
        const isActive = style === sidebarStyle
        const option = messageTree("header.appearance.styles")[style]
        return (
          <Tooltip key={style}>
            <TooltipTrigger asChild>
              <button
                type="button"
                aria-label={option.label}
                aria-pressed={isActive}
                onClick={() => setSidebarStyle(style)}
                className={cn(
                  "rounded-lg p-0.5 transition-colors outline-none",
                  isActive
                    ? "ring-2 ring-primary ring-offset-1 ring-offset-background"
                    : "hover:bg-accent"
                )}
              >
                <SidebarStyleSwatch style={style} />
              </button>
            </TooltipTrigger>
            <TooltipContent side="bottom">
              <p className="font-medium">{option.label}</p>
              <p className="text-muted-foreground">{option.description}</p>
            </TooltipContent>
          </Tooltip>
        )
      })}
    </div>
  )
})

export const BrandColorPicker = memo(function BrandColorPicker() {
  const brand = useAppearanceStore((s) => s.brand)
  const setBrand = useAppearanceStore((s) => s.setBrand)

  return (
    <div className="flex flex-wrap gap-2 p-1">
      {BRAND_COLORS.map((color) => {
        const isActive = color === brand
        const option = { label: messageTree("header.appearance.brands")[color] }
        return (
          <Tooltip key={color}>
            <TooltipTrigger asChild>
              <button
                type="button"
                aria-label={option.label}
                aria-pressed={isActive}
                onClick={() => setBrand(color)}
                data-brand={color}
                className={cn(
                  "flex size-6 shrink-0 items-center justify-center rounded-full bg-primary ring-offset-1 ring-offset-background transition-shadow outline-none",
                  isActive
                    ? "ring-2 ring-primary"
                    : "hover:ring-2 hover:ring-primary/40"
                )}
              >
                {isActive && (
                  <AppHugeIcon
                    icon="CheckIcon"
                    className="size-3.5 text-primary-foreground"
                    strokeWidth={3}
                  />
                )}
              </button>
            </TooltipTrigger>
            <TooltipContent side="bottom">{option.label}</TooltipContent>
          </Tooltip>
        )
      })}
    </div>
  )
})
