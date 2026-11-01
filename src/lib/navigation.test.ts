import { describe, expect, it } from "vitest"

import { toTrailingSlashPathname } from "@/lib/navigation"

describe("toTrailingSlashPathname", () => {
  it.each([
    ["/", "/"],
    ["", "/"],
    ["/dashboard", "/dashboard/"],
    ["/dashboard/", "/dashboard/"],
    ["/ui-kit/tree", "/ui-kit/tree/"],
  ])("%j → %j", (input, expected) => {
    expect(toTrailingSlashPathname(input)).toBe(expected)
  })

  it("is idempotent", () => {
    const once = toTrailingSlashPathname("/users")
    expect(toTrailingSlashPathname(once)).toBe(once)
  })
})
