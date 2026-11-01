import { expect, test } from "@playwright/test"

import { signIn } from "./support"

/**
 * Bookmarked and shared admin URLs must keep working across builds: the same
 * filtered `/users/` URL renders the same first page and keeps its search
 * string as written. Rows come from the mock users store (deterministic seed)
 * and were captured on the Next.js reference build.
 */
const CASES = [
  {
    url: "/users/?keyword=user&sortBy=FullName&sortOrder=asc&pageSize=5",
    usernames: ["user22", "user04", "user16", "user10", "user02"],
  },
  {
    url: "/users/?pageNumber=2&pageSize=5",
    usernames: ["user17", "user16", "user15", "user14", "user13"],
  },
] as const

test.describe("users URL state", () => {
  test.beforeEach(async ({ page }) => {
    await signIn(page, "Admin")
  })

  for (const { url, usernames } of CASES) {
    test(`${url} renders the same rows`, async ({ page }) => {
      await page.goto(url)
      const rows = page.locator("table tbody tr")
      // Skeleton rows come first; wait for the data rows themselves.
      for (const [index, username] of usernames.entries()) {
        await expect(rows.nth(index)).toContainText(username)
      }
      await expect(rows).toHaveCount(usernames.length)
    })

    test(`${url} keeps its search string as written`, async ({ page }) => {
      await page.goto(url)
      await expect(page.locator("table tbody tr").first()).toBeVisible()
      await page.waitForLoadState("networkidle")

      const current = new URL(page.url())
      expect(`${current.pathname}${current.search}`).toBe(url)
    })
  }

  test("invalid values fall back to the defaults", async ({ page }) => {
    await page.goto("/users/?pageNumber=abc&sortBy=Nope&sortOrder=sideways")
    await expect(page.locator("table tbody tr").first()).toBeVisible()
  })
})
