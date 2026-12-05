import { createElement, type ReactNode } from "react"
import { renderToStaticMarkup } from "react-dom/server"
import { describe, expect, it } from "vitest"

import AppTitleLink from "./app-title-link"
import AppTitle from "./app-title"

const html = (node: ReactNode) => renderToStaticMarkup(node)

describe("AppTitle span typography", () => {
  it("preserves the requested level when rendered as a span", () => {
    const markup = html(
      createElement(AppTitle, { isSpan: true, level: 3 }, "Tiêu đề")
    )

    expect(markup).toMatch(/^<span /)
    expect(markup).toContain("text-2xl")
    expect(markup).toContain("font-semibold")
  })
})

describe("AppTitleLink without href", () => {
  it("renders the title markup when there is nothing to click", () => {
    const markup = html(
      createElement(AppTitleLink, { level: 6, isSpan: true }, "Người dùng")
    )

    expect(markup).toContain("Người dùng")
    expect(markup).toContain("text-base")
    expect(markup).toContain("font-semibold")
    expect(markup).not.toContain("<button")
    expect(markup).not.toContain("<a ")
  })

  it("preserves level typography on existing span buttons", () => {
    const markup = html(
      createElement(
        AppTitleLink,
        { isSpan: true, level: 6, onClick: () => {} },
        "Quản trị viên"
      )
    )

    expect(markup).toContain("text-base")
    expect(markup).toContain("font-semibold")
    expect(markup).toContain("<button")
  })

  it("renders a real button when onClick is given", () => {
    const markup = html(
      createElement(
        AppTitleLink,
        {
          isSpan: true,
          onClick: () => {},
          "aria-label": "Quản lý",
        } as never,
        "Người dùng"
      )
    )

    expect(markup).toContain("<button")
    expect(markup).toContain('type="button"')
    expect(markup).toContain('aria-label="Quản lý"')
  })
})

describe("AppTitleLink with href", () => {
  it("renders a real anchor carrying the href", () => {
    const markup = html(
      createElement(
        AppTitleLink,
        { isSpan: true, href: "tel:0123456789" },
        "0123456789"
      )
    )

    expect(markup).toContain("<a ")
    expect(markup).toContain('href="tel:0123456789"')
    expect(markup).toContain("0123456789")
  })

  it("puts aria attributes on the anchor itself when isSpan", () => {
    const markup = html(
      createElement(
        AppTitleLink,
        {
          isSpan: true,
          href: "tel:0123456789",
          "aria-label": "Gọi 0123456789",
        } as never,
        "0123456789"
      )
    )

    expect(markup).toMatch(/^<a /)
    expect(markup).toContain('aria-label="Gọi 0123456789"')
    expect(markup).toContain('href="tel:0123456789"')
  })

  it("keeps the heading semantics when level is used", () => {
    const markup = html(
      createElement(
        AppTitleLink,
        { level: 3, href: "tel:0123456789" },
        "0123456789"
      )
    )

    expect(markup).toContain("<h3")
    expect(markup).toContain('href="tel:0123456789"')
  })

  it("keeps the link styling when className is given", () => {
    // `className` không được đè lên class của phần bấm được — mất focus
    // ring và màu link là hồi quy a11y.
    const markup = html(
      createElement(
        AppTitleLink,
        {
          isSpan: true,
          href: "tel:0123456789",
          className: "block max-w-full truncate text-sm font-normal",
        },
        "0123456789"
      )
    )

    expect(markup).toContain("focus-visible:ring-2")
    expect(markup).toContain("cursor-pointer")
    expect(markup).toContain("truncate")
    expect(markup).toContain("text-sm")
  })

  it("keeps the button styling when className is given", () => {
    const markup = html(
      createElement(
        AppTitleLink,
        {
          isSpan: true,
          onClick: () => {},
          className: "block max-w-full truncate text-sm font-normal",
        } as never,
        "Người dùng"
      )
    )

    expect(markup).toContain("<button")
    expect(markup).toContain("focus-visible:ring-2")
    expect(markup).toContain("cursor-pointer")
    expect(markup).toContain("truncate")
  })

  it("does not push the component's own props down to the DOM", () => {
    const markup = html(
      createElement(
        AppTitleLink,
        { isSpan: true, level: 6, variant: "subtle", href: "tel:0123456789" },
        "0123456789"
      )
    )

    expect(markup).not.toContain("variant=")
    expect(markup).not.toContain("level=")
    expect(markup).not.toContain("isSpan=")
  })

  it("does not carry heading typography onto a span", () => {
    const markup = html(
      createElement(
        AppTitleLink,
        { isSpan: true, href: "tel:0123456789" },
        "0123456789"
      )
    )

    expect(markup).not.toContain("text-4xl")
    expect(markup).not.toContain("font-extrabold")
    expect(markup).not.toContain("mb-4")
  })

  it("forwards a click handler to the anchor", () => {
    let clicked = false
    const markup = html(
      createElement(
        AppTitleLink,
        {
          isSpan: true,
          href: "tel:0123456789",
          onClick: () => {
            clicked = true
          },
        } as never,
        "0123456789"
      )
    )

    expect(markup).toContain('href="tel:0123456789"')
    expect(clicked).toBe(false)
  })
})
