import { createElement, type ReactNode } from "react"
import { renderToStaticMarkup } from "react-dom/server"
import { describe, expect, it, vi } from "vitest"

import NoteConfirmDialog from "./note-confirm-dialog"

// Render the form without a portal so its accessible DOM can be inspected on the server.
vi.mock("./app-dialog", () => ({
  default: ({ children }: { children: ReactNode }) => children,
}))

describe("note confirmation accessibility", () => {
  it("connects every label to a unique textarea, including nested forms", () => {
    const dialog = (key: string) =>
      createElement(NoteConfirmDialog, {
        key,
        open: true,
        title: "Confirm",
        noteLabel: "Reason",
        onOpenChange: () => {},
        onConfirm: () => {},
      })
    const markup = renderToStaticMarkup(
      createElement("div", null, dialog("one"), dialog("two"))
    )
    const ids = [...markup.matchAll(/<textarea[^>]*\bid="([^"]+)"/g)].map(
      (match) => match[1]
    )
    expect(ids).toHaveLength(2)
    expect(new Set(ids).size).toBe(2)
    for (const id of ids) expect(markup).toContain(`for="${id}"`)
  })
})
