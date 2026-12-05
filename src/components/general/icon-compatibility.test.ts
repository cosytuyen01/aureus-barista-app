import { createElement, type ReactNode } from "react"
import { renderToStaticMarkup } from "react-dom/server"
import { Plus } from "lucide-react"
import { describe, expect, it } from "vitest"

import AppHugeIcon from "./app-huge-icon"
import { ButtonApp } from "./app-button"
import { AppNotifyCard, AppNotifyProgressCard } from "../feedback/app-notify"
import { RefreshButton } from "./refresh-button"

const html = (node: ReactNode) => renderToStaticMarkup(node)

describe("shared icon compatibility", () => {
  it("preserves custom SVG component callers in buttons, refresh controls and notifications", () => {
    const CustomIcon = ({ className }: { className?: string }) =>
      createElement("svg", { className, "data-custom-icon": "yes" })
    const button = html(createElement(ButtonApp, { icon: CustomIcon }, "Add"))
    const notification = html(
      createElement(AppNotifyCard, { title: "Saved", icon: CustomIcon })
    )
    const refresh = createElement(RefreshButton, { icon: CustomIcon })
    expect(button).toContain('data-custom-icon="yes"')
    expect(notification).toContain('data-custom-icon="yes"')
    expect(refresh.props.icon).toBe(CustomIcon)
  })
  it("renders both the existing Lucide components and Hugeicons sources", () => {
    expect(html(createElement(AppHugeIcon, { icon: Plus }))).toContain(
      "lucide-plus"
    )
    expect(html(createElement(AppHugeIcon, { icon: "Add01Icon" }))).toContain(
      "<svg"
    )
  })

  it("keeps existing button icon callers working", () => {
    const markup = html(createElement(ButtonApp, { icon: Plus }, "Add"))
    expect(markup).toContain("lucide-plus")
    expect(markup).toContain("Add")
  })

  it("accepts component icons and custom React nodes in notifications", () => {
    expect(
      html(createElement(AppNotifyCard, { title: "Saved", icon: Plus }))
    ).toContain("lucide-plus")
    expect(
      html(
        createElement(AppNotifyCard, {
          title: "Saved",
          icon: createElement("span", null, "Custom icon"),
        })
      )
    ).toContain("Custom icon")
  })

  it("keeps component icon support in progress notifications", () => {
    const CustomIcon = () => createElement("svg", { "data-custom-icon": "yes" })
    expect(
      html(
        createElement(AppNotifyProgressCard, {
          title: "Saving",
          value: 50,
          icon: Plus,
        })
      )
    ).toContain("lucide-plus")
    expect(
      html(
        createElement(AppNotifyProgressCard, {
          title: "Saving",
          value: 50,
          icon: CustomIcon,
        })
      )
    ).toContain('data-custom-icon="yes"')
  })
})
