import { getCookie } from "@tanstack/react-start/server"

import { APP_API_TARGET, APP_DEV_SECRET } from "@/config/env.server"
import type { ServerErrorPayload, ServerResult } from "@/lib/api/handle-api"
import { AUTH_COOKIE_NAME } from "@/features/auth/constants"

// Self-signed / IP-only backend certificates in development only; production
// keeps TLS verification. Set NODE_TLS_REJECT_UNAUTHORIZED=1 to opt out locally.
if (
  process.env.NODE_ENV !== "production" &&
  process.env.NODE_TLS_REJECT_UNAUTHORIZED !== "1"
) {
  process.env.NODE_TLS_REJECT_UNAUTHORIZED = "0"
}

/** Verbs some IIS installs block: retried through POST + method override only on 405. */
const MAY_NEED_OVERRIDE = new Set(["PUT", "PATCH", "DELETE"])

/** Hop-by-hop and browser-only headers never cross the proxy in either direction. */
export const SKIP_HEADERS = new Set([
  "host",
  "connection",
  "transfer-encoding",
  "keep-alive",
  // Backend auth is the Bearer token from the httpOnly cookie, never browser cookies.
  "cookie",
  // The body has already been decoded by `.text()`.
  "content-encoding",
])

/**
 * Dev routes live under `<api root>/dev/*`, not under `/api/v1`. `segments`
 * are the path parts after the proxy prefix.
 */
export function resolveTargetUrl(
  segments: readonly string[],
  search: string,
  apiTarget: string = APP_API_TARGET
): string {
  const query = search ? (search.startsWith("?") ? search : `?${search}`) : ""
  if (segments[0] === "dev") {
    const apiRoot = apiTarget.replace(/\/v1\/?$/, "")
    return `${apiRoot}/dev/${segments.slice(1).join("/")}${query}`
  }
  return `${apiTarget}/${segments.join("/")}${query}`
}

export function filterForwardHeaders(source: Headers): Headers {
  const headers = new Headers()
  source.forEach((value, key) => {
    if (!SKIP_HEADERS.has(key.toLowerCase())) headers.set(key, value)
  })
  return headers
}

export function isBinaryContentType(contentType: string): boolean {
  const ct = contentType.toLowerCase()
  return (
    ct.includes("application/vnd.openxmlformats-officedocument") ||
    ct.includes("application/octet-stream") ||
    ct.includes("application/pdf")
  )
}

function applyMethodOverride(headers: Headers, method: string): void {
  headers.set("X-HTTP-Method-Override", method)
  headers.set("X-HTTP-Method", method)
  headers.set("X-Method-Override", method)
}

/**
 * Sends the real verb first (e.g. PUT when `Allow: GET, PUT`). Only a 405
 * retries as POST with ASP.NET method-override headers, then with `_method`.
 * `signal` cancels the backend call when the caller no longer waits for it.
 */
export async function fetchUpstream(
  targetUrl: string,
  method: string,
  headers: Headers,
  body: BodyInit | undefined,
  signal?: AbortSignal
): Promise<Response> {
  const direct = await fetch(targetUrl, { method, headers, body, signal })
  if (!MAY_NEED_OVERRIDE.has(method) || direct.status !== 405) return direct

  const overrideHeaders = new Headers(headers)
  applyMethodOverride(overrideHeaders, method)
  const tunneled = await fetch(targetUrl, {
    method: "POST",
    headers: overrideHeaders,
    body,
    signal,
  })
  if (tunneled.status !== 405) return tunneled

  const withQuery = `${targetUrl}${targetUrl.includes("?") ? "&" : "?"}_method=${method}`
  return fetch(withQuery, { method: "POST", headers: overrideHeaders, body, signal })
}

/** Bearer token from the httpOnly cookie plus the dev secret for `/dev/*`. */
export function applyBackendAuth(headers: Headers, segments: readonly string[]): void {
  if (!headers.has("authorization")) {
    const token = getCookie(AUTH_COOKIE_NAME)
    if (token) headers.set("Authorization", `Bearer ${token}`)
  }
  if (segments[0] === "dev" && APP_DEV_SECRET && !headers.has("x-dev-secret")) {
    headers.set("X-Dev-Secret", APP_DEV_SECRET)
  }
}

// ─── Typed calls from server functions ───────────────────────────────────────

export type BackendRequest = {
  method: "GET" | "POST" | "PUT" | "PATCH" | "DELETE"
  /** Bare path, e.g. "/users" (same as the services used through the proxy). */
  path: string
  query?: Record<string, string | number | boolean | undefined>
  body?: unknown
}

/** Carries a serialisable payload so server functions can hand it to the client. */
export class BackendCallError extends Error {
  readonly payload: ServerErrorPayload

  constructor(payload: ServerErrorPayload) {
    super(payload.message)
    this.name = "BackendCallError"
    this.payload = payload
  }
}

/** Relative path only: no scheme, no `//`, no backslash, no `..` segments. */
export function isSafeBackendPath(path: string): boolean {
  return (
    path.startsWith("/") &&
    !path.startsWith("//") &&
    !path.includes("\\") &&
    !/[\0\r\n]/.test(path) &&
    !path.split("/").some((segment) => segment === ".." || segment === ".")
  )
}

function buildQuery(query: BackendRequest["query"]): string {
  const params = new URLSearchParams()
  for (const [key, value] of Object.entries(query ?? {})) {
    if (value !== undefined) params.set(key, String(value))
  }
  return params.toString()
}

function readErrorPayload(raw: unknown, status: number): ServerErrorPayload {
  const body = (raw && typeof raw === "object" ? raw : {}) as {
    code?: unknown
    message?: unknown
    error?: unknown
    traceId?: unknown
    errors?: Array<{ code?: unknown; message?: unknown }>
  }
  const first = Array.isArray(body.errors) ? body.errors[0] : undefined
  const asString = (value: unknown) =>
    typeof value === "string" && value ? value : undefined

  return {
    code: asString(body.code) ?? asString(first?.code) ?? `HTTP_${status}`,
    message:
      asString(body.message) ??
      asString(first?.message) ??
      asString(body.error) ??
      "",
    status,
    traceId: asString(body.traceId),
  }
}

/**
 * Calls the backend with the caller's own session. Throws `BackendCallError`
 * for a missing session, an unsafe path, an unreachable backend or a non-2xx
 * response; returns the parsed body otherwise.
 */
export async function callBackend<T>(request: BackendRequest): Promise<T> {
  if (!isSafeBackendPath(request.path)) {
    throw new BackendCallError({ code: "VALIDATION", message: "Invalid path", status: 400 })
  }
  if (!getCookie(AUTH_COOKIE_NAME)) {
    throw new BackendCallError({ code: "UNAUTHORIZED", message: "", status: 401 })
  }
  if (!APP_API_TARGET) {
    console.error("[backend-client] API_PROXY_TARGET not configured")
    throw new BackendCallError({ code: "NETWORK_ERROR", message: "", status: undefined })
  }

  const segments = request.path.split("/").filter(Boolean)
  const targetUrl = resolveTargetUrl(segments, buildQuery(request.query))
  const headers = new Headers({ Accept: "application/json" })
  applyBackendAuth(headers, segments)

  let body: string | undefined
  if (request.body !== undefined) {
    headers.set("Content-Type", "application/json")
    body = JSON.stringify(request.body)
  }

  let upstream: Response
  try {
    upstream = await fetchUpstream(targetUrl, request.method, headers, body)
  } catch (err) {
    console.error("[backend-client] Backend unreachable:", request.method, request.path, err)
    throw new BackendCallError({ code: "NETWORK_ERROR", message: "", status: undefined })
  }

  const text = await upstream.text()
  let parsed: unknown = null
  if (text) {
    try {
      parsed = JSON.parse(text)
    } catch {
      parsed = null
    }
  }

  if (!upstream.ok) throw new BackendCallError(readErrorPayload(parsed, upstream.status))
  return parsed as T
}

/** Turns `BackendCallError` into a `ServerResult` failure the client can read. */
export async function toServerResult<T>(fn: () => Promise<T>): Promise<ServerResult<T>> {
  try {
    return { ok: true, data: await fn() }
  } catch (err) {
    if (err instanceof BackendCallError) return { ok: false, error: err.payload }
    throw err
  }
}
