import { expect, test, type Page } from "@playwright/test"

import { gotoHydrated } from "./support"

const THEME_STORAGE_KEY = "theme"

type FirstPaint = { className: string; colorScheme: string }

/**
 * Records the `<html>` class and `color-scheme` when parsing finishes, which
 * is before any module script (and so before hydration) runs.
 */
async function captureFirstPaint(page: Page): Promise<void> {
  await page.addInitScript(() => {
    document.addEventListener("readystatechange", () => {
      if (document.readyState !== "interactive") return
      const root = document.documentElement
      ;(window as unknown as { __firstPaint: FirstPaint }).__firstPaint = {
        className: root.className,
        colorScheme: root.style.colorScheme,
      }
    })
  })
}

function htmlHasClass(page: Page, name: string) {
  return page.evaluate((cls) => document.documentElement.classList.contains(cls), name)
}

test.describe("theme", () => {
  test("a stored dark theme is on <html> before hydration", async ({ page }) => {
    await page.addInitScript((key) => localStorage.setItem(key, "dark"), THEME_STORAGE_KEY)
    await captureFirstPaint(page)
    await page.goto("/")

    const firstPaint = await page.evaluate(
      () => (window as unknown as { __firstPaint: FirstPaint }).__firstPaint
    )
    expect(firstPaint.className.split(/\s+/)).toContain("dark")
    expect(firstPaint.colorScheme).toBe("dark")
  })

  test("system follows prefers-color-scheme live", async ({ page }) => {
    await page.emulateMedia({ colorScheme: "dark" })
    await gotoHydrated(page, "/")
    expect(await htmlHasClass(page, "dark")).toBe(true)

    await page.emulateMedia({ colorScheme: "light" })
    await expect.poll(() => htmlHasClass(page, "light")).toBe(true)
    expect(await htmlHasClass(page, "dark")).toBe(false)
  })

  test("the d hotkey toggles, persists across reload and syncs tabs", async ({
    context,
    page,
  }) => {
    await page.emulateMedia({ colorScheme: "light" })
    await gotoHydrated(page, "/")
    const other = await context.newPage()
    await other.emulateMedia({ colorScheme: "light" })
    await gotoHydrated(other, "/")

    await page.keyboard.press("d")
    await expect.poll(() => htmlHasClass(page, "dark")).toBe(true)
    expect(await page.evaluate((key) => localStorage.getItem(key), THEME_STORAGE_KEY)).toBe("dark")
    await expect.poll(() => htmlHasClass(other, "dark")).toBe(true)

    await page.reload()
    await page.waitForLoadState("networkidle")
    expect(await htmlHasClass(page, "dark")).toBe(true)

    await page.keyboard.press("d")
    await expect.poll(() => htmlHasClass(page, "light")).toBe(true)
  })

  test("the d hotkey is ignored while typing", async ({ page }) => {
    await page.emulateMedia({ colorScheme: "light" })
    await gotoHydrated(page, "/auth/login")
    await page.locator('input[autocomplete="username"]').click()
    await page.keyboard.press("d")

    expect(await htmlHasClass(page, "dark")).toBe(false)
    await expect(page.locator('input[autocomplete="username"]')).toHaveValue("d")
  })
})
