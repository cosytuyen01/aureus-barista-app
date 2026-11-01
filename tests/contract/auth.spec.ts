import { expect, test, type BrowserContext } from "@playwright/test"

import {
  AUTH_COOKIES,
  expectLoginRedirect,
  gotoHydrated,
  mockAccount,
  normalizePath,
  resolveRedirects,
  signIn,
} from "./support"

/**
 * `narrow` = sent only to the auth endpoints, never to pages: the exact path
 * belongs to the framework (`/api/auth` route handlers, `/_serverFn` server
 * functions), the narrowness is the contract.
 */
const EXPECTED_COOKIE_FLAGS = [
  { name: AUTH_COOKIES.access, httpOnly: true, path: "/" },
  { name: AUTH_COOKIES.refresh, httpOnly: true, path: "narrow" },
  { name: AUTH_COOKIES.session, httpOnly: true, path: "narrow" },
  { name: AUTH_COOKIES.state, httpOnly: false, path: "/" },
] as const

const NARROW_AUTH_PATHS = ["/api/auth", "/_serverFn"]

async function authCookieNames(context: BrowserContext): Promise<string[]> {
  const authNames: readonly string[] = Object.values(AUTH_COOKIES)
  return (await context.cookies())
    .map((cookie) => cookie.name)
    .filter((name) => authNames.includes(name))
}

test.describe("login", () => {
  test("sets the session cookies with the expected flags", async ({ page }) => {
    await signIn(page, "User")
    const cookies = await page.context().cookies()

    for (const expected of EXPECTED_COOKIE_FLAGS) {
      const cookie = cookies.find((item) => item.name === expected.name)

      expect(cookie, `${expected.name} is set`).toBeDefined()
      expect({
        httpOnly: cookie?.httpOnly,
        sameSite: cookie?.sameSite,
        persistent: (cookie?.expires ?? -1) > 0,
      }).toEqual({
        httpOnly: expected.httpOnly,
        sameSite: "Lax",
        persistent: true,
      })
      if (expected.path === "narrow") {
        expect(NARROW_AUTH_PATHS).toContain(cookie?.path)
      } else {
        expect(cookie?.path).toBe(expected.path)
      }
    }

    const refreshPath = cookies.find((c) => c.name === AUTH_COOKIES.refresh)?.path
    const sessionPath = cookies.find((c) => c.name === AUTH_COOKIES.session)?.path
    expect(sessionPath).toBe(refreshPath)
  })

  test("lands on the dashboard by default", async ({ page }) => {
    await signIn(page, "User")

    expect(normalizePath(new URL(page.url()).pathname)).toBe("/dashboard")
  })

  test("follows a safe redirect parameter", async ({ page }) => {
    const user = mockAccount("User")
    await gotoHydrated(page, "/auth/login?redirect=/users/")
    await page.locator('input[autocomplete="username"]').fill(user.username)
    await page
      .locator('input[autocomplete="current-password"]')
      .fill(user.password)
    await page.locator('form [type="submit"]').click()

    await page.waitForURL((url) => normalizePath(url.pathname) === "/users")
  })

  test("rejects a wrong password without setting cookies", async ({ page }) => {
    const user = mockAccount("User")
    await gotoHydrated(page, "/auth/login")
    await page.locator('input[autocomplete="username"]').fill(user.username)
    await page
      .locator('input[autocomplete="current-password"]')
      .fill("not-the-mock-password")
    await page.locator('form [type="submit"]').click()

    await expect(
      page.locator('input[autocomplete="current-password"]')
    ).toHaveAttribute("aria-invalid", "true")
    expect(normalizePath(new URL(page.url()).pathname)).toBe("/auth/login")
    expect(await authCookieNames(page.context())).toEqual([])
  })

  test("a signed-in visit to /auth/login goes to the dashboard", async ({
    page,
  }) => {
    await signIn(page, "Admin")
    await page.goto("/auth/login")

    expect(normalizePath(new URL(page.url()).pathname)).toBe("/dashboard")
  })
})

test.describe("logout", () => {
  test("the user menu signs out and clears every auth cookie", async ({
    page,
  }) => {
    const user = mockAccount("User")
    await signIn(page, "User")

    await page.getByRole("button", { name: user.fullName }).click()
    await page.getByRole("menuitem", { name: "Đăng xuất" }).click()
    await page.waitForURL((url) => url.pathname.startsWith("/auth/login"))

    await expect
      .poll(() => authCookieNames(page.context()))
      .toEqual([])
    expectLoginRedirect(await resolveRedirects(page.request, "/dashboard"))
  })

  // No screen calls logout-all yet. The Next build exposes it as an HTTP route;
  // under TanStack Start it is a server function without a stable URL, checked
  // by the auth server-function tests instead.
  test("logout-all clears every auth cookie", async ({ page }) => {
    await signIn(page, "User")

    const response = await page.request.post("/api/auth/logout-all")
    test.skip(
      response.status() === 404,
      "logout-all has no HTTP route in this build (server function only)"
    )

    expect(response.ok()).toBe(true)
    expect(await authCookieNames(page.context())).toEqual([])
    expectLoginRedirect(await resolveRedirects(page.request, "/dashboard"))
  })
})
