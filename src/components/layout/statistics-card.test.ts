import { createElement } from "react"
import { renderToStaticMarkup } from "react-dom/server"
import { describe, expect, it } from "vitest"

import StatisticsCard from "./statistics-card"

describe("statistics card navigation", () => {
  it.each(["default", "soft"] as const)(
    "links the %s card with an accessible label",
    (variant) => {
      const html = renderToStaticMarkup(
        createElement(StatisticsCard, {
          title: "Users",
          value: "12",
          variant,
          href: "https://example.com/users",
          linkLabel: "View 12 users",
        })
      )
      expect(html).toContain('href="https://example.com/users"')
      expect(html).toContain('aria-label="View 12 users"')
      expect(html).toContain("12")
    }
  )

  it("keeps loading cards inert and preserves the optional sparkline placeholder", () => {
    const html = renderToStaticMarkup(
      createElement(StatisticsCard, {
        title: "Users",
        value: "12",
        loading: true,
        href: "https://example.com/users",
        sparkline: [1, 2, 3],
      })
    )
    expect(html).not.toContain("<a ")
    expect(html).toContain("h-12 w-full")
  })
})
