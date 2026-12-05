import { createElement } from "react"
import { renderToStaticMarkup } from "react-dom/server"
import { describe, expect, it } from "vitest"

import { AppLink } from "./app-link"

function render(props: Parameters<typeof AppLink>[0]): string {
  return renderToStaticMarkup(createElement(AppLink, props))
}

describe("AppLink with an external href", () => {
  it.each([
    "https://example.com/",
    "http://example.com/a?b=1",
    "mailto:support@example.com",
    "tel:0901000000",
    "//cdn.example.com/file.pdf",
  ])("renders a plain anchor for %s", (href) => {
    const html = render({ href, children: "x" })

    expect(html).toBe(`<a href="${href.replace(/&/g, "&amp;")}">x</a>`)
  })

  it("keeps anchor attributes and drops router-only props", () => {
    const html = render({
      href: "https://example.com/",
      target: "_blank",
      rel: "noopener noreferrer",
      className: "underline",
      preload: false,
      replace: true,
      activeProps: { className: "active" },
      children: "Example",
    })

    expect(html).toBe(
      '<a href="https://example.com/" target="_blank" rel="noopener noreferrer" class="underline">Example</a>'
    )
  })

  it.each(["javascript:alert(1)", "data:text/html,hi", "vbscript:msgbox"])(
    "refuses the %s scheme",
    (href) => {
      expect(() => render({ href, children: "x" })).toThrow(
        /refuses the URL scheme/
      )
    }
  )
})
