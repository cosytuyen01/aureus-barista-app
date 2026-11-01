import { createFileRoute, Outlet } from "@tanstack/react-router"

import { LandingShell } from "@/layouts/landing"
import { LandingFooter } from "@/layouts/landing/landing-footer"

/** Public landing pages: no session check (see `src/lib/auth/public-routes.ts`). */
export const Route = createFileRoute("/_landing")({
  component: LandingLayout,
})

function LandingLayout() {
  return (
    <LandingShell footer={<LandingFooter />}>
      <Outlet />
    </LandingShell>
  )
}
