import { beforeEach, describe, expect, it, vi } from "vitest"

const cookieCalls = vi.hoisted(() => ({
  set: [] as Array<{ name: string; options: Record<string, unknown> }>,
  deleted: [] as Array<{ name: string; path?: string }>,
}))

vi.mock("@tanstack/react-start/server", () => ({
  getCookie: vi.fn(),
  setCookie: (name: string, _value: string, options: Record<string, unknown>) => {
    cookieCalls.set.push({ name, options })
  },
  deleteCookie: (name: string, options: { path?: string } = {}) => {
    cookieCalls.deleted.push({ name, path: options.path })
  },
}))

import { clearAuthCookies, setAuthCookies } from "./auth-cookies.server"

const ONE_WEEK_SECONDS = 7 * 24 * 60 * 60

function bundle(expiresInSeconds = 900) {
  return {
    accessToken: "access",
    refreshToken: "refresh",
    sessionId: "session",
    expiresAt: new Date(Date.now() + expiresInSeconds * 1000).toISOString(),
    roles: ["User"],
  }
}

function optionsOf(name: string) {
  return cookieCalls.set.find((call) => call.name === name)?.options
}

beforeEach(() => {
  cookieCalls.set.length = 0
  cookieCalls.deleted.length = 0
  vi.unstubAllEnvs()
})

describe("setAuthCookies", () => {
  it("writes the four cookies with the expected flags and paths", () => {
    setAuthCookies(bundle())

    expect(optionsOf("app_accessToken")).toMatchObject({
      httpOnly: true,
      path: "/",
      sameSite: "lax",
    })
    expect(optionsOf("app_refreshToken")).toMatchObject({
      httpOnly: true,
      path: "/_serverFn",
      sameSite: "lax",
      maxAge: ONE_WEEK_SECONDS,
    })
    expect(optionsOf("app_sessionId")).toMatchObject({
      httpOnly: true,
      path: "/_serverFn",
      maxAge: ONE_WEEK_SECONDS,
    })
    expect(optionsOf("app_authState")).toMatchObject({
      httpOnly: false,
      path: "/",
      maxAge: ONE_WEEK_SECONDS,
    })
  })

  it("never sets a cookie domain (single origin)", () => {
    setAuthCookies(bundle())

    for (const call of cookieCalls.set) {
      expect(call.options).not.toHaveProperty("domain")
    }
  })

  it("ties the access cookie lifetime to the token expiry", () => {
    setAuthCookies(bundle(600))

    const maxAge = optionsOf("app_accessToken")?.maxAge as number
    expect(maxAge).toBeGreaterThan(590)
    expect(maxAge).toBeLessThanOrEqual(600)
  })

  it("keeps a 30-second floor for an already expired token", () => {
    setAuthCookies(bundle(-60))

    expect(optionsOf("app_accessToken")?.maxAge).toBe(30)
  })

  it("marks cookies Secure only in production", () => {
    vi.stubEnv("NODE_ENV", "production")
    setAuthCookies(bundle())

    expect(optionsOf("app_accessToken")?.secure).toBe(true)
  })

  it("reads REFRESH_TOKEN_MAX_AGE_DAYS per call", () => {
    vi.stubEnv("REFRESH_TOKEN_MAX_AGE_DAYS", "1")
    setAuthCookies(bundle())

    expect(optionsOf("app_refreshToken")?.maxAge).toBe(24 * 60 * 60)
  })

  it("drops copies left at the legacy refresh path", () => {
    setAuthCookies(bundle())

    expect(cookieCalls.deleted).toEqual(
      expect.arrayContaining([
        { name: "app_refreshToken", path: "/api/auth" },
        { name: "app_sessionId", path: "/api/auth" },
      ])
    )
  })
})

describe("clearAuthCookies", () => {
  it("clears every cookie at its current and legacy path", () => {
    clearAuthCookies()

    expect(cookieCalls.deleted).toEqual(
      expect.arrayContaining([
        { name: "app_accessToken", path: "/" },
        { name: "app_authState", path: "/" },
        { name: "app_refreshToken", path: "/_serverFn" },
        { name: "app_sessionId", path: "/_serverFn" },
        { name: "app_refreshToken", path: "/api/auth" },
        { name: "app_sessionId", path: "/api/auth" },
      ])
    )
  })
})
