"use client"

import { memo, useRef } from "react"
import { SidebarTrigger } from "@/components/ui/sidebar"
import { cn } from "@/lib/utils"
import UserMenu from "./user-menu"
import { ModeToggleButton } from "@/components/general"
import NotificationBell from "./notification-bell"
import { useBreakpoint } from "@/hooks/use-breakpoint"
import { useScrollPast } from "@/hooks/use-scroll-past"
import AppLogo from "./app-logo"

const MOBILE_HEADER_SCROLLED =
  "border-b border-border/30 bg-white/88 backdrop-blur-xl backdrop-saturate-150"

/**
 * Header admin.
 * - Mobile: sticky top, trong suốt lúc đầu, nền trắng blur khi cuộn.
 * - Desktop: sidebar trigger + actions.
 */
const AppHeader = () => {
  const { isBelow } = useBreakpoint()
  const isMobile = isBelow("lg")
  const headerRef = useRef<HTMLElement>(null)
  const scrolled = useScrollPast(8, headerRef)

  if (isMobile) {
    return (
      <header
        ref={headerRef}
        className={cn(
          "sticky top-0 z-30 w-full transition-[background-color,backdrop-filter,border-color] duration-200",
          scrolled
            ? MOBILE_HEADER_SCROLLED
            : "border-b border-transparent bg-transparent"
        )}
      >
        <div className="flex h-14 items-center gap-2 px-3">
          <AppLogo logoOnly className="h-8 w-8 shrink-0" />

          <div className="flex min-w-0 flex-1 items-center gap-1.5" />

          <div className="flex shrink-0 items-center gap-2">
            <UserMenu compact />
          </div>
        </div>
      </header>
    )
  }

  return (
    <header
      className={cn(
        "sticky top-0 right-0 z-30 flex h-header w-full items-center border-b backdrop-blur transition-[width]",
        "bg-background/95 supports-[backdrop-filter]:bg-background/90"
      )}
    >
      <div className="flex w-full items-center justify-between px-3">
        <div className="flex min-w-0 items-center gap-2">
          <SidebarTrigger className="-ml-1" size="icon-lg" />
          <div className="-my-3 hidden h-13 w-px bg-border lg:block" />
        </div>

        <div className="flex shrink-0 items-center gap-1.5">
          <NotificationBell />
          <ModeToggleButton />
          <UserMenu />
        </div>
      </div>
    </header>
  )
}

export default memo(AppHeader)
