/**
 * Server-side API proxy route.
 *
 * Forwards /api/proxy/<path> → API_PROXY_TARGET/<path>.
 * NODE_TLS_REJECT_UNAUTHORIZED=0 bypasses self-signed / IP-only SSL certs on the backend.
 * Set here (module-level) so it applies in serverless runtimes (Vercel) where next.config.ts
 * does not run at request time. Dev-only: skipped in production to keep TLS enforced.
 */

// Only disable TLS verification in non-production and when not explicitly opted out.
if (
  process.env.NODE_ENV !== "production" &&
  process.env.NODE_TLS_REJECT_UNAUTHORIZED !== "1"
) {
  process.env.NODE_TLS_REJECT_UNAUTHORIZED = "0"
}

import { NextRequest, NextResponse } from "next/server"
import { APP_API_TARGET } from "@/config/env"
import { APP_DEV_SECRET } from "@/config/env"
import { AUTH_COOKIE_NAME } from "@/modules/auth/constants"

/** Verbs that may be blocked by some IIS installs — retry via POST override only on 405. */
const MAY_NEED_OVERRIDE = new Set(["PUT", "PATCH", "DELETE"])

/** Dev routes live under `/api/dev/*`, not under `/api/v1`. */
function resolveTargetUrl(path: string[], search: string): string {
  const query = search ? (search.startsWith("?") ? search : `?${search}`) : ""
  if (path[0] === "dev") {
    const apiRoot = APP_API_TARGET.replace(/\/v1\/?$/, "")
    const rest = path.slice(1).join("/")
    return `${apiRoot}/dev/${rest}${query}`
  }
  return `${APP_API_TARGET}/${path.join("/")}${query}`
}

const SKIP_HEADERS = new Set([
  "host",
  "connection",
  "transfer-encoding",
  "keep-alive",
  /** Browser cookies must not be forwarded — backend auth uses Bearer from httpOnly `token` only. */
  "cookie",
  /** Content-encoding must be stripped — body is already decoded via .text() */
  "content-encoding",
])

function applyMethodOverride(headers: Headers, method: string): void {
  headers.set("X-HTTP-Method-Override", method)
  headers.set("X-HTTP-Method", method)
  headers.set("X-Method-Override", method)
}

async function toProxyResponse(
  upstream: Response,
  debugPath?: string
): Promise<NextResponse> {
  const responseHeaders = new Headers()
  upstream.headers.forEach((value, key) => {
    if (!SKIP_HEADERS.has(key.toLowerCase())) {
      responseHeaders.set(key, value)
    }
  })

  const status = upstream.status
  /** Fetch/Response rejects 204/205/304 when constructed with a body string. */
  const noBody = status === 204 || status === 205 || status === 304

  if (noBody) {
    responseHeaders.delete("content-length")
    return new NextResponse(null, {
      status,
      headers: responseHeaders,
    })
  }

  const upstreamContentType = upstream.headers.get("content-type") ?? ""
  if (isBinaryContentType(upstreamContentType)) {
    const buffer = await upstream.arrayBuffer()
    return new NextResponse(buffer, {
      status,
      headers: responseHeaders,
    })
  }

  const bodyText = await upstream.text()

  return new NextResponse(bodyText, {
    status,
    headers: responseHeaders,
  })
}

async function fetchUpstream(
  targetUrl: string,
  method: string,
  headers: Headers,
  body: BodyInit | undefined
): Promise<Response> {
  console.log(
    "[api/proxy:debug] fetchUpstream:",
    method,
    targetUrl,
    "bodyLen:",
    body ? (typeof body === "string" ? body.length : "?") : 0
  )
  return fetch(targetUrl, { method, headers, body })
}

/**
 * Forward the real HTTP verb first (e.g. PUT when `Allow: GET, PUT`).
 * Only if upstream returns 405, retry as POST + ASP.NET method-override headers.
 */
function isBinaryContentType(contentType: string): boolean {
  const ct = contentType.toLowerCase()
  return (
    ct.includes("application/vnd.openxmlformats-officedocument") ||
    ct.includes("application/octet-stream") ||
    ct.includes("application/pdf")
  )
}

async function forwardWith405Fallback(
  targetUrl: string,
  method: string,
  headers: Headers,
  body: BodyInit | undefined
): Promise<Response> {
  const direct = await fetchUpstream(targetUrl, method, headers, body)
  if (direct.status !== 405) return direct

  const overrideHeaders = new Headers(headers)
  applyMethodOverride(overrideHeaders, method)
  const tunneled = await fetchUpstream(targetUrl, "POST", overrideHeaders, body)
  if (tunneled.status !== 405) return tunneled

  const withQuery = `${targetUrl}${targetUrl.includes("?") ? "&" : "?"}_method=${method}`
  return fetchUpstream(withQuery, "POST", overrideHeaders, body)
}

async function proxyRequest(
  request: NextRequest,
  params: Promise<{ path: string[] }>
): Promise<NextResponse> {
  const { path } = await params
  const targetUrl = resolveTargetUrl(path, request.nextUrl.search)

  const forwardHeaders = new Headers()
  request.headers.forEach((value, key) => {
    if (!SKIP_HEADERS.has(key.toLowerCase())) {
      forwardHeaders.set(key, value)
    }
  })

  // Inject Authorization from httpOnly cookie if not already present
  if (!forwardHeaders.has("authorization")) {
    const token = request.cookies.get(AUTH_COOKIE_NAME)?.value
    if (token) {
      forwardHeaders.set("Authorization", `Bearer ${token}`)
    }
  }

  if (
    path[0] === "dev" &&
    APP_DEV_SECRET &&
    !forwardHeaders.has("x-dev-secret")
  ) {
    forwardHeaders.set("X-Dev-Secret", APP_DEV_SECRET)
  }

  const hasBody = request.method !== "GET" && request.method !== "HEAD"
  const requestContentType = request.headers.get("content-type") ?? ""
  let body: BodyInit | undefined
  if (hasBody) {
    body = requestContentType.includes("multipart/form-data")
      ? await request.arrayBuffer()
      : await request.text()
  }

  let upstream: Response
  try {
    if (MAY_NEED_OVERRIDE.has(request.method)) {
      upstream = await forwardWith405Fallback(
        targetUrl,
        request.method,
        forwardHeaders,
        body
      )
    } else {
      upstream = await fetchUpstream(
        targetUrl,
        request.method,
        forwardHeaders,
        body
      )
    }
  } catch (err) {
    console.error("[api/proxy] Failed to reach backend:", targetUrl, err)
    return NextResponse.json(
      {
        success: false,
        errors: [
          { code: "NETWORK_ERROR", message: "Không thể kết nối đến server" },
        ],
      },
      { status: 502 }
    )
  }

  return toProxyResponse(upstream, path.join("/"))
}

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ path: string[] }> }
) {
  return proxyRequest(request, params)
}
export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ path: string[] }> }
) {
  return proxyRequest(request, params)
}
export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ path: string[] }> }
) {
  return proxyRequest(request, params)
}
export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ path: string[] }> }
) {
  return proxyRequest(request, params)
}
export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ path: string[] }> }
) {
  return proxyRequest(request, params)
}
