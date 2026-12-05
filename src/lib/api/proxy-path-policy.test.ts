import { describe, expect, it } from "vitest"

import { isProxyPathAllowed } from "./proxy-path-policy"

describe("isProxyPathAllowed", () => {
  it.each([
    ["admin endpoint", ["admin", "app-releases"]],
    ["admin in upper case", ["ADMIN"]],
    ["percent-encoded admin", ["%61dmin", "app-releases"]],
    ["parent segment that would resolve to admin", ["x", "..", "admin"]],
    ["current-directory segment", ["."]],
    ["encoded parent segment", ["x", "%2E%2E", "admin"]],
    ["encoded slash inside a segment", ["a%2Fdmin"]],
    ["encoded backslash inside a segment", ["a%5Cb"]],
    ["malformed percent encoding", ["%E0%A4%A"]],
  ])("rejects %s", (_label, segments) => {
    expect(isProxyPathAllowed(segments)).toBe(false)
  })

  it.each([
    ["auth me", ["auth", "me"]],
    ["module list", ["farms"]],
    ["dev route", ["dev", "status"]],
    ["admin further down the path", ["teams", "admin"]],
    ["empty path", []],
  ])("allows %s", (_label, segments) => {
    expect(isProxyPathAllowed(segments)).toBe(true)
  })
})
