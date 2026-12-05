import { expect, test } from "@playwright/test"

import { siteConfig } from "@/config/site"

import { signIn } from "./support"

function withSiteName(title: string): string {
  return `${title} - ${siteConfig.name}`
}

test.describe("public document head", () => {
  test("landing page head", async ({ page }) => {
    await page.goto("/")

    await expect(page.locator("html")).toHaveAttribute("lang", "vi")
    await expect(page).toHaveTitle(
      withSiteName("Aureus Barista — Nguyên liệu thức uống đẳng cấp")
    )
    await expect(page.locator('meta[name="robots"]')).toHaveAttribute(
      "content",
      "index, follow"
    )
    await expect(page.locator('link[rel="canonical"]')).toHaveAttribute(
      "href",
      new URL("/", siteConfig.url).toString()
    )
    await expect(
      page.getByRole("heading", {
        level: 1,
        name: /Nguyên liệu vượt trội/,
      })
    ).toBeVisible()
  })

  test("theme is fixed to light", async ({ page }) => {
    await page.goto("/")

    await expect(page.locator('meta[name="theme-color"]')).toHaveAttribute(
      "content",
      "#ffffff"
    )
    await expect(page.locator('meta[name="color-scheme"]')).toHaveAttribute(
      "content",
      "light"
    )
    await expect(page.locator("html")).toHaveClass(/light/)
    await expect(page.locator("html")).not.toHaveClass(/dark/)
  })

  test("login page uses the title template", async ({ page }) => {
    await page.goto("/auth/login")

    await expect(page.locator("html")).toHaveAttribute("lang", "vi")
    await expect(page).toHaveTitle(withSiteName("Đăng nhập"))
  })
})

test.describe("signed-in document head", () => {
  const PAGES = [
    { path: "/dashboard", title: siteConfig.name, heading: "Tổng quan" },
    { path: "/users", title: withSiteName("Người dùng"), heading: "Người dùng" },
    { path: "/monitoring", title: siteConfig.name, heading: "Giám sát vận hành" },
    { path: "/feature-flags", title: siteConfig.name, heading: "Cờ tính năng" },
    { path: "/ui-kit/tree", title: siteConfig.name, heading: "AppTree" },
  ] as const

  test.beforeEach(async ({ page }) => {
    await signIn(page, "Admin")
  })

  for (const { path, title, heading } of PAGES) {
    test(`${path} title and heading`, async ({ page }) => {
      await page.goto(path)

      await expect(page).toHaveTitle(title)
      await expect(
        page.getByRole("heading", { name: heading, exact: true }).first()
      ).toBeVisible()
    })
  }
})

test.describe("crawler files", () => {
  test("robots.txt is served", async ({ request }) => {
    const response = await request.get("/robots.txt")
    const body = await response.text()

    expect(response.status()).toBe(200)
    expect(response.headers()["content-type"]).toContain("text/plain")
    expect(body).toMatch(/^User-Agent: \*$/im)
    for (const prefix of ["/api/", "/app/", "/dev/"]) {
      expect(body).toContain(`Disallow: ${prefix}`)
    }
    expect(body).toContain(
      `Sitemap: ${new URL("sitemap.xml", siteConfig.url).toString()}`
    )
  })

  test("sitemap.xml lists the landing page", async ({ request }) => {
    const response = await request.get("/sitemap.xml")

    expect(response.status()).toBe(200)
    expect(response.headers()["content-type"]).toContain("xml")
    const body = await response.text()
    expect(body).toContain(`<loc>${new URL("/", siteConfig.url).toString()}</loc>`)
    // Portal pages sit behind sign-in and must never be listed.
    for (const privatePath of ["/dashboard", "/users", "/monitoring", "/feature-flags", "/ui-kit"]) {
      expect(body).not.toContain(privatePath)
    }
  })
})
