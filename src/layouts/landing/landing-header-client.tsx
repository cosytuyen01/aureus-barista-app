import { AppLink } from "@/components/navigation/app-link"
import { usePathname } from "@/lib/navigation"
import { useCallback, useMemo } from "react"
import AppLogo from "@/layouts/protected/app-logo"
import { Button } from "@/components/ui/button"
import { NavMenuBar, type NavMenuNode } from "@/components/navigation"
import { LANDING_LOGIN_HREF, LANDING_NAV } from "@/config/nav"
import { cn } from "@/lib/utils"
import { LandingContainer } from "./landing-container"
import { LandingMobileNav } from "./landing-mobile-nav"
import { isNavNodeActive, toNavMenuNodes } from "./landing-nav-nodes"
import { useScrolled } from "./use-scrolled"
import { ButtonApp } from "@/components/general"

type LandingHeaderClientProps = {
  overlay: boolean
  nav: Record<string, string>
}

/**
 * Phần client của header — chỉ chứa logic scroll-aware.
 *
 * Tách khỏi `landing-header.tsx` (Server Component) vì `useScrolled` là hook
 * client: gọi hook trong Server Component sẽ ném lỗi ngay khi SSR. `nav` đã
 * được server nạp sẵn và đưa vào qua prop để không kéo i18n server API sang
 * bundle client.
 *
 * Menu dùng `NavMenuBar` thay cho `NavigationMenu` của shadcn: primitive kia
 * định vị panel bằng JS đo viewport nên vỡ khi header có nền trong suốt và
 * chiều cao riêng như ở đây.
 */
export function LandingHeaderClient({
  overlay,
  nav,
}: LandingHeaderClientProps) {
  const scrolled = useScrolled(24)
  const pathname = usePathname()
  // const transparent = overlay && !scrolled;
  const transparent = overlay && false

  const navNodes = useMemo(() => toNavMenuNodes(LANDING_NAV, nav), [nav])
  const isActive = useCallback(
    (node: NavMenuNode) => isNavNodeActive(node, pathname),
    [pathname]
  )

  return (
    <header
      data-transparent={transparent}
      className={cn(
        "fixed inset-x-0 top-0 z-50 h-landing-header transition-colors duration-200 ease-out",
        transparent
          ? "bg-transparent"
          : "border-b bg-background/95 supports-[backdrop-filter]:bg-background/85 supports-[backdrop-filter]:backdrop-blur"
      )}
    >
      <LandingContainer className="flex h-full items-center justify-between gap-5">
        <AppLogo className="h-8" tone={transparent ? "onDark" : "auto"} />

        {/* Trang chủ mặc định không có mục menu — để trống thay vì dựng thanh rỗng. */}
        {navNodes.length > 0 && (
          <NavMenuBar
            items={navNodes}
            ariaLabel={nav.primaryNav ?? "Primary"}
            tone={transparent ? "onDark" : "default"}
            isActive={isActive}
            className="hidden lg:block"
          />
        )}

        <div className="flex items-center gap-2">
          <AppLink href={LANDING_LOGIN_HREF}>
            <ButtonApp
              isGradient
              variant={transparent ? "outline" : "default"}
              className={cn(
                "hidden h-9 px-4 text-sm lg:inline-flex",
                transparent &&
                  "border-white/40 bg-white/10 text-white hover:bg-white/20 hover:text-white"
              )}
            >
              {nav.login}
            </ButtonApp>
          </AppLink>
          <LandingMobileNav onDark={transparent} />
        </div>
      </LandingContainer>
    </header>
  )
}

export default LandingHeaderClient
