import { expect, test } from "@playwright/test"

import type { RoleCode } from "@/config/roles"

import {
  expectLoginRedirect,
  finalHop,
  isRedirect,
  normalizePath,
  resolveRedirects,
  signIn,
  type Hop,
} from "./support"

const APP_PATHS = ["/dashboard", "/users"] as const
const DEV_PATHS = ["/monitoring", "/feature-flags", "/ui-kit/tree"] as const
const INTERNAL_PREFIX_PATHS = [
  ["/app/dashboard", "/dashboard"],
  ["/dev/monitoring", "/monitoring"],
] as const

function visitedPaths(hops: Hop[]): string[] {
  return hops.map((hop) => normalizePath(hop.url.pathname))
}

function expectRenderedAt(hops: Hop[], path: string): void {
  const last = finalHop(hops)
  expect(last.status).toBe(200)
  expect(normalizePath(last.url.pathname)).toBe(path)
}

test.describe("signed out", () => {
  test("/ renders the landing page", async ({ request }) => {
    const hops = await resolveRedirects(request, "/")

    expect(hops).toHaveLength(1)
    expectRenderedAt(hops, "/")
  })

  test("/auth/login renders", async ({ request }) => {
    expectRenderedAt(await resolveRedirects(request, "/auth/login"), "/auth/login")
  })

  for (const path of APP_PATHS) {
    test(`${path} redirects to login and keeps the return path`, async ({
      request,
    }) => {
      const last = expectLoginRedirect(await resolveRedirects(request, path))

      expect(normalizePath(last.url.searchParams.get("redirect") ?? "")).toBe(
        path
      )
    })
  }

  for (const path of DEV_PATHS) {
    test(`${path} redirects to login`, async ({ request }) => {
      expectLoginRedirect(await resolveRedirects(request, path))
    })
  }

  for (const [path, clean] of INTERNAL_PREFIX_PATHS) {
    test(`${path} redirects to ${clean}, then to login`, async ({
      request,
    }) => {
      const hops = await resolveRedirects(request, path)

      expect(visitedPaths(hops)).toContain(clean)
      expectLoginRedirect(hops)
    })
  }

  test("an unknown path is gated like any private route", async ({
    request,
  }) => {
    expectLoginRedirect(await resolveRedirects(request, "/does-not-exist"))
  })
})

const ROLE_EXPECTATIONS: Record<RoleCode, { devPortal: boolean }> = {
  User: { devPortal: false },
  Admin: { devPortal: true },
}

for (const [role, { devPortal }] of Object.entries(ROLE_EXPECTATIONS) as [
  RoleCode,
  { devPortal: boolean },
][]) {
  test.describe(`signed in as ${role}`, () => {
    test.beforeEach(async ({ page }) => {
      await signIn(page, role)
    })

    test("/ still renders the landing page", async ({ page }) => {
      expectRenderedAt(await resolveRedirects(page.request, "/"), "/")
    })

    test("/auth/login redirects to the dashboard", async ({ page }) => {
      const hops = await resolveRedirects(page.request, "/auth/login")

      expect(hops.some((hop) => isRedirect(hop.status))).toBe(true)
      expectRenderedAt(hops, "/dashboard")
    })

    test("/auth/login honours a safe redirect parameter", async ({ page }) => {
      expectRenderedAt(
        await resolveRedirects(page.request, "/auth/login?redirect=/users/"),
        "/users"
      )
    })

    for (const path of APP_PATHS) {
      test(`${path} renders`, async ({ page }) => {
        expectRenderedAt(await resolveRedirects(page.request, path), path)
      })
    }

    for (const path of DEV_PATHS) {
      test(`${path} ${devPortal ? "renders" : "redirects to the dashboard"}`, async ({
        page,
      }) => {
        const hops = await resolveRedirects(page.request, path)

        expectRenderedAt(hops, devPortal ? path : "/dashboard")
      })
    }

    for (const [path, clean] of INTERNAL_PREFIX_PATHS) {
      test(`${path} redirects to ${clean}`, async ({ page }) => {
        const hops = await resolveRedirects(page.request, path)

        expect(visitedPaths(hops)).toContain(clean)
        const landing =
          clean === "/monitoring" && !devPortal ? "/dashboard" : clean
        expectRenderedAt(hops, landing)
      })
    }

    test("an unknown path returns 404", async ({ page }) => {
      const last = finalHop(
        await resolveRedirects(page.request, "/does-not-exist")
      )

      expect(last.status).toBe(404)
      expect(normalizePath(last.url.pathname)).toBe("/does-not-exist")
    })
  })
}

test.describe("trailing slash", () => {
  test("a path without a trailing slash is permanently redirected", async ({
    page,
  }) => {
    await signIn(page, "User")
    const response = await page.request.get("/dashboard", { maxRedirects: 0 })

    expect([301, 308]).toContain(response.status())
    expect(
      new URL(response.headers()["location"] ?? "", response.url()).pathname
    ).toBe("/dashboard/")
  })
})
