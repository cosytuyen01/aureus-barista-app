import {
  createCsrfMiddleware,
  createMiddleware,
  createStart,
} from "@tanstack/react-start"

/**
 * Extensions of files served from `public/`. An allow-list rather than "the
 * last segment has a dot": valid slugs may contain dots and are pages.
 */
const STATIC_FILE_EXTENSIONS = new Set([
  ".ico",
  ".png",
  ".jpg",
  ".jpeg",
  ".gif",
  ".svg",
  ".webp",
  ".avif",
  ".css",
  ".js",
  ".map",
  ".json",
  ".txt",
  ".xml",
  ".webmanifest",
  ".woff",
  ".woff2",
  ".ttf",
  ".otf",
  ".eot",
  ".pdf",
  ".mp4",
  ".webm",
])

/** Paths outside page routing: server functions, the API proxy, static files. */
function isPagePath(pathname: string): boolean {
  if (pathname.startsWith("/_serverFn") || pathname.startsWith("/api/")) {
    return false
  }
  const lower = pathname.toLowerCase()
  const dot = lower.lastIndexOf(".")
  return dot === -1 || !STATIC_FILE_EXTENSIONS.has(lower.slice(dot))
}

/**
 * Pages live at slashed URLs (`/dashboard/`), as with `trailingSlash: true` in
 * the Next app. The router alone answers 307; crawlers and caches need the
 * permanent 308 the old site sent.
 */
const trailingSlashMiddleware = createMiddleware().server(
  ({ request, next }) => {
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
  }
)

// A custom start file disables the automatic CSRF guard, so add it back.
export const startInstance = createStart(() => ({
  requestMiddleware: [
    trailingSlashMiddleware,
    createCsrfMiddleware({ filter: (ctx) => ctx.handlerType === "serverFn" }),
  ],
}))
