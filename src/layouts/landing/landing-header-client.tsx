import { ArrowRight, Gift, Search } from "lucide-react"
import { useCallback, useMemo } from "react"

import { ButtonApp } from "@/components/general"
import { NavMenuBar, type NavMenuNode } from "@/components/navigation"
import { AppLink } from "@/components/navigation/app-link"
import {
  LANDING_LOGIN_HREF,
  LANDING_NAV,
  LANDING_SAMPLE_HREF,
} from "@/config/nav"
import AppLogo from "@/layouts/protected/app-logo"
import { usePathname } from "@/lib/navigation"
import { cn } from "@/lib/utils"

import { LandingContainer } from "./landing-container"
import { LandingMobileNav } from "./landing-mobile-nav"
import { isNavNodeActive, toNavMenuNodes } from "./landing-nav-nodes"
import { useScrolled } from "./use-scrolled"

type LandingHeaderClientProps = {
  overlay: boolean
  nav: Record<string, string>
}

/**
 * Header glass trên nền lá: scroll thì đặc hơn; CTA nhận mẫu dùng secondary.
 *
 * Blur nằm ở lớp nền riêng (sibling), không gắn lên `<header>` — nếu header
 * có `backdrop-filter` thì dropdown con mất blur khi scroll (CSS backdrop root).
 */
export function LandingHeaderClient({
  overlay,
  nav,
}: LandingHeaderClientProps) {
  const scrolled = useScrolled(24)
  const pathname = usePathname()
  const compact = !overlay || scrolled

  const navNodes = useMemo(() => toNavMenuNodes(LANDING_NAV, nav), [nav])
  const isActive = useCallback(
    (node: NavMenuNode) => isNavNodeActive(node, pathname),
    [pathname]
  )

  return (
    <header
      data-scrolled={compact}
      className="fixed inset-x-0 top-0 z-50 h-landing-header"
    >
      <div
        aria-hidden
        className={cn(
          "pointer-events-none absolute inset-0 -z-10 transition-[background,box-shadow,border-color] duration-200 ease-out",
          compact
            ? "landing-glass-strong border-b border-white/40 backdrop-blur-xl backdrop-saturate-150"
            : "border-b border-transparent bg-transparent"
        )}
      />

      <LandingContainer className="relative flex h-full items-center justify-between gap-5">
        <AppLogo className="h-8" href="/" />

        {navNodes.length > 0 && (
          <div className="landing-nav-pill hidden lg:block">
            <NavMenuBar
              items={navNodes}
              ariaLabel={nav.primaryNav ?? "Primary"}
              isActive={isActive}
              className="text-brand-secondary"
            />
          </div>
        )}

        <div className="flex items-center gap-2">
          <AppLink
            href={LANDING_LOGIN_HREF}
            className="hidden text-sm font-medium text-brand-secondary/70 transition-colors hover:text-brand-secondary lg:inline"
          >
            {nav.login}
          </AppLink>
          <button
            type="button"
            aria-label={nav.search ?? "Search"}
            className="landing-glass hidden size-10 items-center justify-center rounded-full text-brand-secondary transition hover:bg-white/70 lg:inline-flex"
          >
            <Search className="size-4" aria-hidden />
          </button>
          <ButtonApp
            asChild
            className="hidden h-10 rounded-full bg-brand-secondary px-4 text-sm text-white shadow-[0_10px_24px_-10px_rgb(15_60_4_/_0.55)] hover:bg-brand-secondary/90 lg:inline-flex"
          >
            <AppLink
              href={LANDING_SAMPLE_HREF}
              className="inline-flex items-center gap-2"
            >
              <Gift className="size-4" aria-hidden />
              {nav.sample ?? "Nhận mẫu thử"}
              <ArrowRight className="size-3.5" aria-hidden />
            </AppLink>
          </ButtonApp>
          <LandingMobileNav />
        </div>
      </LandingContainer>
    </header>
  )
}

export default LandingHeaderClient
