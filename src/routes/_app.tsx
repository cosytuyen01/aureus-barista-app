import { createFileRoute, Outlet, type ErrorComponentProps } from "@tanstack/react-router"
import { useEffect } from "react"

import { AgentationDev } from "@/components/dev/agentation-dev"
import { QueryErrorState } from "@/components/feedback"
import { getAppNav } from "@/config/nav"
import { ProtectedShell } from "@/layouts/protected/protected-shell"
import { ApiRequestError } from "@/lib/api/handle-api"
import { m } from "@/lib/i18n/messages"
import { reportError } from "@/lib/monitoring/report-error"
import { SessionRestorer } from "@/features/auth/components/session-restorer"
import { resolvePortalGate } from "@/features/auth/lib/portal-gate"
import { AuthSessionProvider } from "@/features/auth/providers/auth-session-provider"

/** App Portal: every signed-in role. Pathless, so URLs stay `/dashboard`, `/users`. */
export const Route = createFileRoute("/_app")({
  beforeLoad: async ({ context, location }) => ({
    gate: await resolvePortalGate({
      queryClient: context.queryClient,
      pathname: location.pathname,
      portal: "app",
    }),
  }),
  // Personal pages: no shared cache may store them.
  headers: () => ({ "Cache-Control": "private, no-store" }),
  component: AppPortalLayout,
  errorComponent: AppPortalError,
})

function AppPortalLayout() {
  const { gate } = Route.useRouteContext()

  if (gate.restoreSession) return <SessionRestorer />

  return (
    <>
      {/* Role comes from the server read, so the sidebar renders right on first paint. */}
      <AuthSessionProvider session={gate.session}>
        <ProtectedShell
          navSections={getAppNav(gate.session.primaryRole)}
          defaultSidebarOpen={gate.sidebarOpen}
        >
          <Outlet />
        </ProtectedShell>
      </AuthSessionProvider>
      <AgentationDev />
    </>
  )
}

/**
 * Render bug inside the App Portal. It sits under the portal layout, so the
 * sidebar and header stay and the user can move on instead of a full-page 500.
 * List screens catch API errors themselves (`ScreenQueryError`).
 */
function AppPortalError({ error, reset }: ErrorComponentProps) {
  useEffect(() => {
    reportError(error, { source: "boundary" })
  }, [error])

  // An API error that still lands here keeps its kind-specific copy; the rest
  // are render bugs, not "data failed to load".
  const copy =
    error instanceof ApiRequestError
      ? undefined
      : {
          title: m["errors.unexpected.title"](),
          description: m["errors.unexpected.description"](),
        }

  return (
    <QueryErrorState
      error={error}
      onRetry={reset}
      title={copy?.title}
      description={copy?.description}
      className="mx-3 mt-6 rounded-lg border border-dashed bg-card px-4 md:mx-5"
    />
  )
}
