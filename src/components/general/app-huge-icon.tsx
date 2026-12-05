import { HugeiconsIcon, type IconSvgElement } from "@hugeicons/react"
import * as AllIcons from "@hugeicons/core-free-icons"
import { HelpCircleIcon } from "@hugeicons/core-free-icons"
import { cn } from "@/lib/utils" // Sử dụng utility của Shadcn UI
import {
  createElement,
  type ComponentType,
  type HTMLProps,
  type SVGProps,
} from "react"
import type { LucideIcon } from "lucide-react"

/**
 * Chỉ nhận tên kết thúc bằng `Icon` — đúng dạng resolver tra được.
 * `Extract` loại các export không phải icon (vd nhóm `*FreeIcons`) và các
 * bản alias không đuôi `Icon` mà auto-thêm hậu tố sẽ chỉ tới icon khác.
 */
export type IconName = Extract<keyof typeof AllIcons, `${string}Icon`>

/** Component SVG tùy chỉnh được các button, bảng và menu hiện có nhận vào. */
export type AppIconComponent = ComponentType<
  SVGProps<SVGSVGElement> & { size?: number | string }
>

/** Tên/dữ liệu Hugeicons hoặc component SVG của các caller hiện có. */
export type AppIconSource =
  IconName | IconSvgElement | LucideIcon | AppIconComponent

interface CustomIconProps {
  // Cho phép nhận cả tên icon (string) HOẶC import trực tiếp (any/object)
  icon: AppIconSource
  size?: number | string
  color?: string
  strokeWidth?: number
  className?: string
}

const AppHugeIcon = ({
  icon,
  size = 24,
  color = "currentColor",
  strokeWidth = 2,
  className,
  ...props
}: CustomIconProps & HTMLProps<SVGSVGElement>) => {
  // Component icon cũ được render trực tiếp; dữ liệu Hugeicons là mảng SVG.
  if (
    typeof icon === "function" ||
    (typeof icon === "object" && !Array.isArray(icon) && "$$typeof" in icon)
  ) {
    return createElement(icon as AppIconComponent, {
      size,
      color,
      strokeWidth,
      className: cn("shrink-0 transition-colors duration-200", className),
      ...props,
    })
  }
  let SelectedIcon = icon

  // Nếu dev truyền vào chuỗi string (ví dụ từ API hoặc JSON config)
  if (typeof icon === "string") {
    // Tự động thêm hậu tố 'Icon' nếu truyền thiếu
    const formattedName = icon.endsWith("Icon") ? icon : `${icon}Icon`

    SelectedIcon = (AllIcons as Record<string, any>)[formattedName]

    // Fallback nếu chuỗi truyền vào không khớp với icon nào trong thư viện
    if (!SelectedIcon) {
      console.warn(
        `[Icon Component]: Không tìm thấy icon "${formattedName}" trong Hugeicons.`
      )
      SelectedIcon = HelpCircleIcon
    }
  }

  return (
    <HugeiconsIcon
      icon={SelectedIcon as IconSvgElement}
      size={size}
      color={color}
      strokeWidth={strokeWidth}
      className={cn("shrink-0 transition-colors duration-200", className)}
      {...props}
    />
  )
}

export default AppHugeIcon
