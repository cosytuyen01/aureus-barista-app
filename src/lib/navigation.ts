import { useQueryClient } from "@tanstack/react-query"
import {
  redirect,
  useLocation,
  useParams as useRouterParams,
  useRouter as useTanStackRouter,
} from "@tanstack/react-router"
import { useMemo } from "react"

import { authKeys } from "@/features/auth/constants"

/**
 * Navigation gateway. Callers keep the Next-shaped API (`useRouter`,
 * `usePathname`, `useSearchParams`, `useParams`) while TanStack Router does
 * the work; the router-level progress bar replaces the toploader events.
 */

export type AppRouter = {
  push(href: string): void
  replace(href: string): void
  back(): void
  /**
   * Re-reads server state, the counterpart of a Next server refresh: drops the
   * cached portal session (cookies may have changed) and re-runs route
   * `beforeLoad`/loaders.
   */
  refresh(): void
}

/**
 * The Next app ran with `trailingSlash: true`, so its `usePathname()` returned
 * `/users/`. Active-menu helpers in `src/config/nav` rely on that shape.
 */
export function toTrailingSlashPathname(pathname: string): string {
  if (!pathname || pathname === "/") return "/"
  return pathname.endsWith("/") ? pathname : `${pathname}/`
}

/**
 * Redirect (for `beforeLoad`) to a same-origin path known only at runtime and
 * already sanitised by the caller. Typed `to` cannot express such paths.
 */
export function redirectToPath(path: string) {
  return redirect({ href: path } as never)
}

export function useRouter(): AppRouter {
  const router = useTanStackRouter()
  const queryClient = useQueryClient()

  return useMemo<AppRouter>(
    () => ({
      push: (href) => void router.navigate({ href }),
      replace: (href) => void router.navigate({ href, replace: true }),
      back: () => router.history.back(),
      refresh: () => {
        queryClient.removeQueries({ queryKey: authKeys.session })
        void router.invalidate()
      },
    }),
    [router, queryClient]
  )
}

export function usePathname(): string {
  const pathname = useLocation({ select: (location) => location.pathname })
  return toTrailingSlashPathname(pathname)
}

/** Read-only by convention, like Next's `ReadonlyURLSearchParams`. */
export function useSearchParams(): URLSearchParams {
  const searchStr = useLocation({ select: (location) => location.searchStr })
  return useMemo(() => new URLSearchParams(searchStr), [searchStr])
}

export function useParams(): Record<string, string> {
  const params = useRouterParams({ strict: false }) as Record<string, unknown>
  return useMemo(
    () =>
      Object.fromEntries(
        Object.entries(params)
          .filter(([, value]) => value !== undefined)
          .map(([key, value]) => [key, String(value)])
      ),
    [params]
  )
}
