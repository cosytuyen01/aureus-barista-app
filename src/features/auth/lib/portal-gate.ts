import type { QueryClient } from "@tanstack/react-query"
import { redirect } from "@tanstack/react-router"

import { hasPortalAccess, type Portal } from "@/config/portal-access"
import { redirectToPath } from "@/lib/navigation"

import { authKeys } from "../constants"
import { getPortalStateFn, type PortalState } from "../server/auth-functions"
import type { ServerSession } from "../types"

/**
 * Client navigations re-run `beforeLoad`; a short cache keeps them from paying
 * one server round trip each. `router.refresh()` drops it whenever cookies
 * change (login, logout, session restore).
 */
const PORTAL_STATE_STALE_MS = 30_000

export type PortalGate =
  | { restoreSession: true; session: null; sidebarOpen: boolean }
  | { restoreSession: false; session: ServerSession; sidebarOpen: boolean }

/** Cached gate state; shared by the portal layouts and `/auth/login`. */
export function fetchPortalState(queryClient: QueryClient): Promise<PortalState> {
  return queryClient.fetchQuery({
    queryKey: authKeys.session,
    queryFn: () => getPortalStateFn(),
    staleTime: PORTAL_STATE_STALE_MS,
  })
}

/**
 * UX gate for portal routes: decides redirect vs. render from the session
 * read on the server. Authorisation still happens in every server function and
 * in the data proxy; a forged `app_authState` only buys an empty shell.
 */
export async function resolvePortalGate(options: {
  queryClient: QueryClient
  pathname: string
  portal: Portal
}): Promise<PortalGate> {
  const state = await fetchPortalState(options.queryClient)

  if (!state.session) {
    // Access token expired but the session may live on: refresh on the client
    // instead of signing the user out every 15 minutes.
    if (state.hasAuthState) {
      return { restoreSession: true, session: null, sidebarOpen: state.sidebarOpen }
    }
    throw redirect({ to: "/auth/login/", search: { redirect: options.pathname } })
  }

  if (!hasPortalAccess(state.session.roles, options.portal)) {
    throw options.portal === "dev"
      ? redirectToPath("/dashboard/")
      : redirect({ to: "/auth/login/" })
  }

  return {
    restoreSession: false,
    session: state.session,
    sidebarOpen: state.sidebarOpen,
  }
}
