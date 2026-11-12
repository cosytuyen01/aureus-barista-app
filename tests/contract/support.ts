import {
  expect,
  type APIRequestContext,
  type Page,
} from "@playwright/test"

import type { RoleCode } from "@/config/roles"
import {
  findMockUser,
  type MockUser,
} from "@/features/auth/mocks/auth-users.mock"

export const AUTH_COOKIES = {
  access: "app_accessToken",
  refresh: "app_refreshToken",
  state: "app_authState",
  session: "app_sessionId",
} as const

const MOCK_USERNAME_BY_ROLE: Record<RoleCode, string> = {
  Admin: "admin",
  User: "user",
}

const MAX_REDIRECT_HOPS = 6

export function mockAccount(role: RoleCode): MockUser {
  const user = findMockUser(MOCK_USERNAME_BY_ROLE[role])
  if (!user?.roles.includes(role)) {
    throw new Error(`No mock account carries the ${role} role`)
  }
  return user
}

/**
 * Waits until client JavaScript has loaded. Interacting earlier submits the
 * server-rendered form natively, before React handles it.
 */
export async function gotoHydrated(page: Page, path: string): Promise<void> {
  await page.goto(path)
  await page.waitForLoadState("networkidle")
}

/** Signs in through the login form so the suite stays framework-agnostic. */
export async function signIn(page: Page, role: RoleCode): Promise<void> {
  const user = mockAccount(role)

  await gotoHydrated(page, "/auth/login")
  const form = page.locator("form").filter({
    has: page.locator('input[autocomplete="current-password"]'),
  })
  await form.locator('input[autocomplete="username"]').fill(user.username)
  await form.locator('input[autocomplete="current-password"]').fill(user.password)
  await form.locator('[type="submit"]').click()

  await page.waitForURL((url) => !url.pathname.startsWith("/auth/login"))
}

export type Hop = { status: number; url: URL }

export function isRedirect(status: number): boolean {
  return status >= 300 && status < 400
}

/**
 * Follows redirects by hand so every hop's status stays observable; the
 * request context shares cookies with the page it came from.
 */
export async function resolveRedirects(
  request: APIRequestContext,
  path: string
): Promise<Hop[]> {
  const hops: Hop[] = []
  let target = path

  for (let i = 0; i < MAX_REDIRECT_HOPS; i++) {
    const response = await request.get(target, { maxRedirects: 0 })
    const url = new URL(response.url())
    hops.push({ status: response.status(), url })

    const location = response.headers()["location"]
    if (!isRedirect(response.status()) || !location) return hops
    target = new URL(location, url).toString()
  }

  throw new Error(
    `More than ${MAX_REDIRECT_HOPS} redirects from ${path}: ${hops
      .map((hop) => `${hop.status} ${hop.url.pathname}`)
      .join(" → ")}`
  )
}

export function finalHop(hops: Hop[]): Hop {
  const last = hops.at(-1)
  if (!last) throw new Error("Redirect chain is empty")
  return last
}

export function expectLoginRedirect(hops: Hop[]): Hop {
  expect(hops.some((hop) => isRedirect(hop.status))).toBe(true)
  const last = finalHop(hops)
  expect(last.status).toBe(200)
  expect(last.url.pathname).toMatch(/^\/auth\/login\/?$/)
  return last
}

export function normalizePath(pathname: string): string {
  return pathname.replace(/\/+$/, "") || "/"
}
