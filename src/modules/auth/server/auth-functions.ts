import { createServerFn } from "@tanstack/react-start"
import { getCookie, setResponseHeader } from "@tanstack/react-start/server"
import * as z from "zod"

import { APP_AUTH_USE_MOCK } from "@/config/env"
import { APP_API_TARGET } from "@/config/env.server"
import { readAuthClaims, readAuthStateRoles } from "@/lib/auth/auth-claims"

import { findMockUser, findMockUserById, toUserProfile } from "../mocks"
import type { LoginSession, ServerSession, UserProfile } from "../types"
import {
  forwardBffGetRequest,
  handleBffNetworkError,
  mapUpstreamError,
  readUpstreamJson,
  requireApiTarget,
  toEnvelope,
  toErrorEnvelope,
  type AuthEnvelope,
  type AuthOkEnvelope,
} from "../utils/auth-bff.server"
import {
  clearAuthCookies,
  setAuthCookies,
} from "../utils/auth-cookies.server"
import { revokeSessionAndClearCookies } from "../utils/auth-logout.server"
import {
  buildMockTokenBundle,
  readMockRefreshUserId,
} from "../utils/auth-mock.server"
import { readAuthCookies } from "./auth-cookie-store.server"

export type {
  AuthEnvelope,
  AuthErrorEnvelope,
  AuthOkEnvelope,
} from "../utils/auth-bff.server"

/** Exact shape of `POST /api/v1/auth/login` and `/auth/refresh` (docs/api/api-auth.md). */
type UpstreamTokens = {
  accessToken?: string
  refreshToken?: string
  expiresAt?: string
  sessionId?: string
  roles?: string[]
}

/** Shape only; the handler keeps the friendly VALIDATION message for blanks. */
const loginInputSchema = z.object({
  username: z.string().max(256),
  password: z.string().max(1024),
})

/**
 * Auth responses carry personal data or set cookies: never cache them. When a
 * function runs inside SSR this header lands on the page response too, so it
 * matches the portal routes' value.
 */
function noStore(): void {
  setResponseHeader("Cache-Control", "private, no-store")
}

// ─── login ───────────────────────────────────────────────────────────────────

export const loginFn = createServerFn({ method: "POST" })
  .validator(loginInputSchema)
  .handler(async ({ data }): Promise<AuthEnvelope<LoginSession>> => {
    noStore()
    const username = data.username.trim()
    const password = data.password

    if (!username || !password) {
      return toErrorEnvelope(
        "VALIDATION",
        "Vui lòng nhập tên đăng nhập và mật khẩu",
        400
      )
    }

    return APP_AUTH_USE_MOCK
      ? mockLogin(username, password)
      : realLogin(username, password)
  })

async function mockLogin(
  username: string,
  password: string
): Promise<AuthEnvelope<LoginSession>> {
  const user = findMockUser(username)
  if (!user || user.password !== password) {
    return toErrorEnvelope(
      "INVALID_CREDENTIALS",
      "Tên đăng nhập hoặc mật khẩu không đúng",
      401
    )
  }

  const bundle = await buildMockTokenBundle(user)
  setAuthCookies(bundle)
  return toEnvelope({
    expiresAt: bundle.expiresAt,
    sessionId: bundle.sessionId,
    roles: bundle.roles,
  })
}

/** The backend sometimes drops the first connection after idling: retry once. */
async function fetchUpstreamLogin(body: string): Promise<Response> {
  let lastError: unknown
  for (let attempt = 0; attempt < 2; attempt++) {
    try {
      return await fetch(`${APP_API_TARGET}/auth/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body,
      })
    } catch (err) {
      lastError = err
      if (attempt === 0) await new Promise((resolve) => setTimeout(resolve, 250))
    }
  }
  throw lastError
}

async function realLogin(
  username: string,
  password: string
): Promise<AuthEnvelope<LoginSession>> {
  if (!requireApiTarget("auth/login")) {
    return toErrorEnvelope("NETWORK_ERROR", "Không thể kết nối đến server", 502)
  }

  try {
    const upstream = await fetchUpstreamLogin(
      JSON.stringify({ username, password })
    )
    const raw = await readUpstreamJson(upstream)

    if (!upstream.ok) {
      const { code, message, status } = mapUpstreamError(raw, upstream.status)
      return toErrorEnvelope(code, message, status)
    }

    const data = (raw ?? {}) as UpstreamTokens
    if (!data.accessToken || !data.expiresAt) {
      console.error("[auth/login] upstream 200 without accessToken/expiresAt")
      return toErrorEnvelope(
        "UPSTREAM_ERROR",
        "Máy chủ trả về dữ liệu không hợp lệ",
        502
      )
    }

    // Tokens never enter the response body; they live in httpOnly cookies only.
    const roles = data.roles ?? []
    setAuthCookies({
      accessToken: data.accessToken,
      refreshToken: data.refreshToken ?? null,
      sessionId: data.sessionId ?? null,
      expiresAt: data.expiresAt,
      roles,
    })
    return toEnvelope({
      expiresAt: data.expiresAt,
      sessionId: data.sessionId ?? "",
      roles,
    })
  } catch (err) {
    return handleBffNetworkError("auth/login", err)
  }
}

// ─── refresh ─────────────────────────────────────────────────────────────────

/**
 * The refresh token lives in an httpOnly cookie while the backend wants it in
 * the body, so only server code can forward it.
 */
export const refreshFn = createServerFn({ method: "POST" }).handler(
  async (): Promise<AuthEnvelope<LoginSession>> => {
    noStore()
    const { refreshToken, sessionId, authState } = readAuthCookies()

    if (!refreshToken) {
      clearAuthCookies()
      return toErrorEnvelope(
        "REFRESH_TOKEN_REQUIRED",
        "Phiên đăng nhập đã kết thúc",
        401
      )
    }

    return APP_AUTH_USE_MOCK
      ? mockRefresh(refreshToken, sessionId ?? null)
      : realRefresh(refreshToken, readAuthStateRoles(authState))
  }
)

async function mockRefresh(
  refreshToken: string,
  sessionId: string | null
): Promise<AuthEnvelope<LoginSession>> {
  // Re-issue for the refresh token's own user; issuing an admin token here
  // would turn refresh into a privilege escalation.
  const userId = readMockRefreshUserId(refreshToken)
  const user = userId ? findMockUserById(userId) : undefined

  if (!user) {
    clearAuthCookies()
    return toErrorEnvelope(
      "REFRESH_TOKEN_INVALID",
      "Phiên đăng nhập không hợp lệ",
      401
    )
  }

  const bundle = await buildMockTokenBundle(user, sessionId ?? undefined)
  setAuthCookies(bundle)
  return toEnvelope({
    expiresAt: bundle.expiresAt,
    sessionId: bundle.sessionId,
    roles: bundle.roles,
  })
}

async function realRefresh(
  refreshToken: string,
  previousRoles: string[]
): Promise<AuthEnvelope<LoginSession>> {
  if (!requireApiTarget("auth/refresh")) {
    return toErrorEnvelope("NETWORK_ERROR", "Không thể kết nối đến server", 502)
  }

  try {
    const upstream = await fetch(`${APP_API_TARGET}/auth/refresh`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ refreshToken }),
    })
    const raw = await readUpstreamJson(upstream)

    if (!upstream.ok) {
      const { code, message } = mapUpstreamError(raw, upstream.status)

      // Rotated by another tab: the cookie already holds the new token, so keep
      // the session and let the client retry once instead of signing out.
      if (code === "REFRESH_TOKEN_ROTATED") {
        return toErrorEnvelope(code, message, 409)
      }

      clearAuthCookies()
      return toErrorEnvelope(code, message, 401)
    }

    const data = (raw ?? {}) as UpstreamTokens
    if (!data.accessToken || !data.expiresAt) {
      clearAuthCookies()
      return toErrorEnvelope(
        "REFRESH_TOKEN_INVALID",
        "Phiên đăng nhập đã hết hạn",
        401
      )
    }

    // Missing `roles` keeps the current ones; [] would strip a valid session.
    const roles = Array.isArray(data.roles) ? data.roles : previousRoles

    // The backend rotates the refresh token on every call; not storing it
    // makes the next refresh send a dead token.
    setAuthCookies({
      accessToken: data.accessToken,
      refreshToken: data.refreshToken ?? null,
      sessionId: data.sessionId ?? null,
      expiresAt: data.expiresAt,
      roles,
    })
    return toEnvelope({
      expiresAt: data.expiresAt,
      sessionId: data.sessionId ?? "",
      roles,
    })
  } catch (err) {
    return handleBffNetworkError("auth/refresh", err)
  }
}

// ─── logout ──────────────────────────────────────────────────────────────────

/** Revokes this session only; the session id comes from the cookie, not the client. */
export const logoutFn = createServerFn({ method: "POST" }).handler(
  async (): Promise<AuthOkEnvelope<null>> => {
    noStore()
    return revokeSessionAndClearCookies({
      allSessions: false,
      loggerPrefix: "auth/logout",
    })
  }
)

/** Revokes every session of the account; the backend derives the user from the refresh token. */
export const logoutAllFn = createServerFn({ method: "POST" }).handler(
  async (): Promise<AuthOkEnvelope<null>> => {
    noStore()
    return revokeSessionAndClearCookies({
      allSessions: true,
      loggerPrefix: "auth/logout-all",
    })
  }
)

// ─── me / session ────────────────────────────────────────────────────────────

export const meFn = createServerFn({ method: "GET" }).handler(
  async (): Promise<AuthEnvelope<UserProfile>> => {
    noStore()
    const { accessToken, authState } = readAuthCookies()
    if (!accessToken) return toErrorEnvelope("UNAUTHORIZED", "Chưa đăng nhập", 401)

    if (!APP_AUTH_USE_MOCK) {
      return forwardBffGetRequest<UserProfile>("/auth/me", accessToken, "auth/me")
    }

    const claims = readAuthClaims(accessToken, authState)
    if (!claims) {
      return toErrorEnvelope("UNAUTHORIZED", "Phiên đăng nhập không hợp lệ", 401)
    }

    const user = findMockUserById(claims.sub)
    if (!user) return toErrorEnvelope("UNAUTHORIZED", "Tài khoản không tồn tại", 401)

    return toEnvelope(toUserProfile(user))
  }
)

function readServerSession(): ServerSession | null {
  const { accessToken, authState } = readAuthCookies()
  if (!accessToken) return null

  const claims = readAuthClaims(accessToken, authState)
  if (!claims) return null

  return {
    userId: claims.sub,
    roles: claims.roles,
    primaryRole: claims.primaryRole,
  }
}

/** Session read from cookies on the server. */
export const getSessionFn = createServerFn({ method: "GET" }).handler(
  async (): Promise<ServerSession | null> => {
    noStore()
    return readServerSession()
  }
)

export type PortalState = {
  session: ServerSession | null
  /**
   * `app_authState` survives the access token: when it is present but the
   * session is gone, the client can still refresh instead of signing in again.
   */
  hasAuthState: boolean
  sidebarOpen: boolean
}

/** Everything the portal gate needs, in one round trip per navigation. */
export const getPortalStateFn = createServerFn({ method: "GET" }).handler(
  async (): Promise<PortalState> => {
    noStore()
    return {
      session: readServerSession(),
      hasAuthState: Boolean(readAuthCookies().authState),
      sidebarOpen: getCookie("sidebar_state") !== "false",
    }
  }
)
