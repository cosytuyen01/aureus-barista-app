import { AppImage } from "@/components/data-display/app-image"
import { AppLink } from "@/components/navigation/app-link"
import { memo } from "react"
import { APP_LOGO } from "@/config/assets"
import { siteConfig } from "@/config/site"
import { cn } from "@/lib/utils"
import { APP_ROUTES } from "@/config/routes"

interface AppLogoProps {
  /** Sidebar đang mở rộng — thu gọn thì chỉ hiện logo vuông. */
  open?: boolean
  logoOnly?: boolean
  className?: string
  /**
   * `auto` (mặc định): màu chữ theo sáng/tối của giao diện.
   * `onDark`: luôn dùng màu sáng — cho header landing khi còn trong suốt đè lên
   * ảnh hero, lúc đó nền tối bất kể theme đang là gì.
   */
  tone?: "auto" | "onDark"
  href?: string
}

/**
 * Logo vuông kèm tên site. Dùng một SVG cho cả hai nền nên không cần render hai
 * biến thể theo theme — `dark:` của Tailwind lo phần còn lại, không phụ thuộc JS.
 */
const AppLogo = ({
  open = true,
  logoOnly = false,
  className,
  tone = "auto",
  href = APP_ROUTES.dashboard,
}: AppLogoProps) => {
  const compact = logoOnly || !open
  const onDark = tone === "onDark"

  return (
    <AppLink
      href={href}
      aria-label={siteConfig.name}
      className="inline-flex items-center gap-2"
    >
      <AppImage
        src={APP_LOGO.icon}
        alt={siteConfig.name}
        width={36}
        height={36}
        decoding="async"
        fetchPriority="high"
        className={cn("h-9 w-9 shrink-0 object-contain", className)}
      />
      {!compact && (
        <span
          className={cn(
            "truncate text-sm font-semibold tracking-tight",
            onDark ? "text-white" : "text-foreground"
          )}
        >
          {siteConfig.name}
        </span>
      )}
    </AppLink>
  )
}

export default memo(AppLogo)