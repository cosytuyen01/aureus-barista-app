import { describe, expect, it } from "vitest"

import {
  getPortalsForRoles,
  hasPortalAccess,
  type Portal,
} from "@/config/portal-access"

describe("hasPortalAccess", () => {
  it.each<[string, readonly string[], Portal, boolean]>([
    ["Admin", ["Admin"], "app", true],
    ["Admin", ["Admin"], "dev", true],
    ["User", ["User"], "app", true],
    ["User", ["User"], "dev", false],
    ["Admin + User", ["User", "Admin"], "dev", true],
    ["no role", [], "app", false],
    ["no role", [], "dev", false],
    ["lower-case admin", ["admin"], "dev", false],
  ])("%s on %s portal → %s", (_label, roles, portal, expected) => {
    expect(hasPortalAccess(roles, portal)).toBe(expected)
  })
})

describe("getPortalsForRoles", () => {
  it.each<[readonly string[], Portal[]]>([
    [["Admin"], ["app", "dev"]],
    [["User"], ["app"]],
    [[], []],
  ])("%j → %j", (roles, expected) => {
    expect(getPortalsForRoles(roles)).toEqual(expected)
  })
})
