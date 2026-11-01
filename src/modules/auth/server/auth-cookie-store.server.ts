import { deleteCookie, getCookie, setCookie } from "@tanstack/react-start/server"

import {
  AUTH_COOKIE_NAME,
  AUTH_STATE_KEY,
  REFRESH_COOKIE_NAME,
  SESSION_ID_COOKIE_NAME,
} from "../constants"

export type AuthCookieName =
  | typeof AUTH_COOKIE_NAME
  | typeof REFRESH_COOKIE_NAME
  | typeof AUTH_STATE_KEY
  | typeof SESSION_ID_COOKIE_NAME

export type AuthCookieWriteOptions = {
  path: string
  maxAge: number
  httpOnly: boolean
}

export type AuthCookieValues = {
  accessToken?: string
  refreshToken?: string
  sessionId?: string
  authState?: string
}

/**
 * Thin adapter over the request-scoped cookie helpers of TanStack Start. Only
 * valid inside a server function, route handler or `beforeLoad` on the server.
 *
 * `sameSite: "lax"` (not `strict`): strict drops the cookie on top-level
 * navigations from other sites, so an emailed deep link would bounce through
 * login once. Lax still blocks cross-site writes.
 */
export function writeAuthCookie(
  name: AuthCookieName,
  value: string,
  options: AuthCookieWriteOptions
): void {
  setCookie(name, value, {
    ...options,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
  })
}

export function clearAuthCookie(name: AuthCookieName, path: string): void {
  deleteCookie(name, { path })
}

export function readAuthCookies(): AuthCookieValues {
  return {
    accessToken: getCookie(AUTH_COOKIE_NAME),
    refreshToken: getCookie(REFRESH_COOKIE_NAME),
    sessionId: getCookie(SESSION_ID_COOKIE_NAME),
    authState: getCookie(AUTH_STATE_KEY),
  }
}
