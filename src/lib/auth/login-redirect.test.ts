import { describe, expect, it } from "vitest"

import {
  isSafeRedirectPath,
  resolveSignedInRedirectPath,
} from "@/lib/auth/login-redirect"

describe("isSafeRedirectPath", () => {
  it.each(["/dashboard", "/users?page=2&sort=name", "/ui-kit/tree#node-1"])(
    "accepts same-origin path %s",
    (path) => {
      expect(isSafeRedirectPath(path)).toBe(true)
    }
  )

  it.each([
    ["absolute http URL", "http://evil.example"],
    ["absolute https URL", "https://evil.example/dashboard"],
    ["javascript scheme", "javascript:alert(1)"],
    ["protocol-relative", "//evil.example"],
    ["slash-backslash", "/\\evil.example"],
    ["leading backslash", "\\\\evil.example"],
    ["encoded protocol-relative", "%2F%2Fevil.example"],
    ["encoded slash-backslash", "/%5Cevil.example"],
    ["encoded traversal", "/..%2F..%2Fevil.example"],
    ["plain traversal", "/users/../../evil"],
    ["encoded CRLF", "/dashboard%0D%0ASet-Cookie:x=1"],
    ["encoded tab", "/%09/evil.example"],
    ["invalid percent encoding", "/%E0%A4%A"],
    ["relative path", "dashboard"],
    ["empty string", ""],
  ])("rejects %s", (_label, path) => {
    expect(isSafeRedirectPath(path)).toBe(false)
  })

  it.each(["/auth/login", "/AUTH/LOGIN?redirect=/users", "/login"])(
    "rejects login path %s to avoid a redirect loop",
    (path) => {
      expect(isSafeRedirectPath(path)).toBe(false)
    }
  )
})

describe("resolveSignedInRedirectPath", () => {
  it("keeps a safe redirect", () => {
    expect(
      resolveSignedInRedirectPath({ roles: ["User"], redirectParam: "/users/" })
    ).toBe("/users/")
  })

  it.each(["//evil.example", "https://evil.example", "/\\evil.example"])(
    "falls back to the portal home for unsafe redirect %s",
    (redirectParam) => {
      expect(
        resolveSignedInRedirectPath({ roles: ["Admin"], redirectParam })
      ).toBe("/dashboard")
    }
  )

  it("uses the dashboard when no redirect is given", () => {
    expect(
      resolveSignedInRedirectPath({ roles: ["User"], redirectParam: null })
    ).toBe("/dashboard")
  })

  it("returns null when no portal is reachable", () => {
    expect(
      resolveSignedInRedirectPath({ roles: [], redirectParam: "/users/" })
    ).toBeNull()
  })
})
