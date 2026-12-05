import { createFileRoute } from "@tanstack/react-router"

import {
  applyBackendAuth,
  fetchUpstream,
  filterForwardHeaders,
  isBinaryContentType,
  resolveTargetUrl,
  SKIP_HEADERS,
} from "@/lib/api/backend-client.server"
import { isProxyPathAllowed } from "@/lib/api/proxy-path-policy"

/**
 * Generic proxy for modules not yet on server functions:
 * `/api/proxy/<path>` → `API_PROXY_TARGET/<path>` (`/dev/*` → `<api root>/dev/*`),
 * with the caller's Bearer token taken from the httpOnly cookie.
 */
async function proxyRequest(
  request: Request,
  splat: string | undefined
): Promise<Response> {
  const segments = (splat ?? "").split("/").filter(Boolean)
  // 404 rather than 403 so the proxy does not confirm which paths exist upstream.
  if (!isProxyPathAllowed(segments)) {
    return new Response(null, { status: 404 })
  }
  const targetUrl = resolveTargetUrl(segments, new URL(request.url).search)

  const headers = filterForwardHeaders(request.headers)
  applyBackendAuth(headers, segments)

  const isRead = request.method === "GET" || request.method === "HEAD"

  let body: BodyInit | undefined
  if (!isRead) {
    body = (request.headers.get("content-type") ?? "").includes(
      "multipart/form-data"
    )
      ? await request.arrayBuffer()
      : await request.text()
  }

  let upstream: Response
  try {
    // Reads stop when the caller leaves; a write already holds its whole body
    // and still reaches the backend, so it is never cut off half-way.
    upstream = await fetchUpstream(
      targetUrl,
      request.method,
      headers,
      body,
      isRead ? request.signal : undefined
    )
  } catch (err) {
    // The caller left, the backend is fine: `src/server.ts` answers quietly.
    if (request.signal.aborted) throw err
    console.error("[api/proxy] Failed to reach backend:", targetUrl, err)
    return Response.json(
      {
        success: false,
        errors: [
          { code: "NETWORK_ERROR", message: "Không thể kết nối đến server" },
        ],
      },
      { status: 502 }
    )
  }

  const responseHeaders = new Headers()
  upstream.headers.forEach((value, key) => {
    if (!SKIP_HEADERS.has(key.toLowerCase())) responseHeaders.set(key, value)
  })

  const status = upstream.status
  // Response rejects a body for 204/205/304.
  if (status === 204 || status === 205 || status === 304) {
    responseHeaders.delete("content-length")
    return new Response(null, { status, headers: responseHeaders })
  }

  const payload = isBinaryContentType(
    upstream.headers.get("content-type") ?? ""
  )
    ? await upstream.arrayBuffer()
    : await upstream.text()
  return new Response(payload, { status, headers: responseHeaders })
}

export const Route = createFileRoute("/api/proxy/$")({
  server: {
    handlers: {
      GET: ({ request, params }) => proxyRequest(request, params._splat),
      POST: ({ request, params }) => proxyRequest(request, params._splat),
      PUT: ({ request, params }) => proxyRequest(request, params._splat),
      PATCH: ({ request, params }) => proxyRequest(request, params._splat),
      DELETE: ({ request, params }) => proxyRequest(request, params._splat),
    },
  },
})
