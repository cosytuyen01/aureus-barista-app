import { createElement, type ReactNode } from "react"
import { renderToStaticMarkup } from "react-dom/server"
import { describe, expect, it } from "vitest"

import { Slot, asChildProps } from "./slot"

const html = (node: ReactNode) => renderToStaticMarkup(node)

describe("Slot", () => {
  it("merges props into its only child and lets the child win on conflicts", () => {
    // Only JSX exempts `data-*` from excess-property checks; a variable does too.
    const slotProps = {
      className: "from-slot",
      style: { color: "red" },
      "data-who": "slot",
      title: "slot",
    }
    const markup = html(
      createElement(
        Slot,
        slotProps,
        createElement("a", {
          className: "from-child",
          style: { margin: 4 },
          "data-who": "child",
          href: "/target",
        })
      )
    )

    expect(markup).toMatch(/^<a /)
    expect(markup).toContain('href="/target"')
    expect(markup).toContain('data-who="child"')
    expect(markup).toContain('title="slot"')
    expect(markup).toMatch(/class="[^"]*from-slot[^"]*"/)
    expect(markup).toMatch(/class="[^"]*from-child[^"]*"/)
    expect(markup).toContain("color:red")
    expect(markup).toContain("margin:4px")
  })

  it("renders nothing when the child is not an element", () => {
    expect(html(createElement(Slot, { className: "x" }, "text"))).toBe("")
  })
})

describe("asChildProps", () => {
  it("hands the single child over as `render` when asChild is set", () => {
    const child = createElement("button")
    expect(asChildProps(true, child)).toEqual({ render: child })
  })

  it("passes children through otherwise", () => {
    expect(asChildProps(false, "label")).toEqual({ children: "label" })
    expect(asChildProps(undefined, "label")).toEqual({ children: "label" })
  })

  it("falls back to children when asChild has no element to render", () => {
    expect(asChildProps(true, "label")).toEqual({ children: "label" })
  })
})
