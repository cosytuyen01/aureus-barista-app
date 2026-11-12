import { createFileRoute, Outlet } from "@tanstack/react-router"

import { DEV_NAV } from "@/config/nav"
import { ProtectedShell } from "@/layouts/protected/protected-shell"
import { SessionRestorer } from "@/features/auth/components/session-restorer"
import { resolvePortalGate } from "@/features/auth/lib/portal-gate"
import { AuthSessionProvider } from "@/features/auth/providers/auth-session-provider"

/** Dev Portal (`/monitoring`, `/feature-flags`, `/ui-kit/*`): Admin only. */
export const Route = createFileRoute("/_dev")({
  beforeLoad: async ({ context, location }) => ({
    gate: await resolvePortalGate({
      queryClient: context.queryClient,
      pathname: location.pathname,
      portal: "dev",
    }),
  }),
  headers: () => ({ "Cache-Control": "private, no-store" }),
  component: DevPortalLayout,
})

function DevPortalLayout() {
  const { gate } = Route.useRouteContext()

  if (gate.restoreSession) return <SessionRestorer />

  return (
    <AuthSessionProvider session={gate.session}>
      <ProtectedShell navSections={DEV_NAV} defaultSidebarOpen={gate.sidebarOpen}>
        <Outlet />
      </ProtectedShell>
    </AuthSessionProvider>
  )
}
