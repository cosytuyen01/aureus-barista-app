import type { ReactNode } from "react"

import { TooltipProvider } from "@/components/ui/tooltip"

import { FloatingContact } from "./floating-contact"
import { LandingHeader } from "./landing-header"

/**
 * Vỏ chung cho mọi trang trong nhóm route landing.
 *
 * Nền `bg.png` full-page; header glass đè lên; FAB liên hệ (W10) cố định.
 * Footer nhận qua prop để layout khác có thể thay mà không sửa shell.
 */
export function LandingShell({
  children,
  footer,
}: {
  children: ReactNode
  footer: ReactNode
}) {
  return (
    <TooltipProvider delayDuration={200}>
      <div className="landing-page-bg flex min-h-dvh flex-col">
        <LandingHeader />
        <main className="relative z-0 flex-1">{children}</main>
        {footer}
        <FloatingContact />
      </div>
    </TooltipProvider>
  )
}

export default LandingShell
