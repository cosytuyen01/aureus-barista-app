import {
  createCsrfMiddleware,
  createMiddleware,
  createStart,
} from "@tanstack/react-start"

/** Paths outside page routing: server functions, the API proxy, files with an extension. */
function isPagePath(pathname: string): boolean {
  if (pathname.startsWith("/_serverFn") || pathname.startsWith("/api/")) {
    return false
  }
  const lastSegment = pathname.slice(pathname.lastIndexOf("/") + 1)
  return !lastSegment.includes(".")
}

/**
 * Pages live at slashed URLs (`/dashboard/`), as with `trailingSlash: true` in
 * the Next app. The router alone answers 307; crawlers and caches need the
 * permanent 308 the old site sent.
 */
const trailingSlashMiddleware = createMiddleware().server(({ request, next }) => {
  const url = new URL(request.url)
  const needsSlash =
    (request.method === "GET" || request.method === "HEAD") &&
    !url.pathname.endsWith("/") &&
    isPagePath(url.pathname)

  if (!needsSlash) return next()

  return new Response(null, {
    status: 308,
    headers: { Location: `${url.pathname}/${url.search}` },
  })
})

// A custom start file disables the automatic CSRF guard, so add it back.
export const startInstance = createStart(() => ({
  requestMiddleware: [
    trailingSlashMiddleware,
    createCsrfMiddleware({ filter: (ctx) => ctx.handlerType === "serverFn" }),
  ],
}))
