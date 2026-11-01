import { QueryClient } from "@tanstack/react-query"
import {
  createRouter,
  useRouter,
  type ErrorComponentProps,
} from "@tanstack/react-router"
import { setupRouterSsrQueryIntegration } from "@tanstack/react-router-ssr-query"
import { useEffect } from "react"

import { FallbackShell } from "@/components/feedback/fallback-shell"
import { reportError } from "@/lib/monitoring/report-error"
import { decodeSearch, encodeSearch } from "@/lib/url-state/search-schemas"
import {
  createBrowserQueryClient,
  createServerQueryClient,
} from "@/lib/query/query-client"
import { notifyBackgroundRefetchError } from "@/providers/root-providers"

import { routeTree } from "./routeTree.gen"

/**
 * The browser factory returns a module-level singleton, which on the server
 * would share one cache across every request and user. The server gets a
 * fresh client per request instead.
 */
function createQueryClient(): QueryClient {
  return typeof window === "undefined"
    ? createServerQueryClient()
    : createBrowserQueryClient({
        onBackgroundError: notifyBackgroundRefetchError,
      })
}

function DefaultErrorComponent({ error, reset }: ErrorComponentProps) {
  const router = useRouter()

  useEffect(() => {
    reportError(error, { source: "boundary" })
  }, [error])

  return (
    <FallbackShell
      variant="error"
      onReset={() => {
        reset()
        void router.invalidate()
      }}
    />
  )
}

function DefaultNotFoundComponent() {
  return <FallbackShell variant="not-found" />
}

export function getRouter() {
  const queryClient = createQueryClient()

  const router = createRouter({
    routeTree,
    context: { queryClient },
    defaultPreload: "intent",
    defaultErrorComponent: DefaultErrorComponent,
    defaultNotFoundComponent: DefaultNotFoundComponent,
    scrollRestoration: true,
    // Matches the Next app (`trailingSlash: true`), so URLs and canonicals stay identical.
    trailingSlash: "always",
    // Plain-string search params encoded exactly as before (nuqs), instead of
    // the router's JSON encoding: bookmarked and shared URLs keep working.
    parseSearch: decodeSearch,
    stringifySearch: encodeSearch,
  })
  setupRouterSsrQueryIntegration({ router, queryClient })

  return router
}

declare module "@tanstack/react-router" {
  interface Register {
    router: ReturnType<typeof getRouter>
  }
}
