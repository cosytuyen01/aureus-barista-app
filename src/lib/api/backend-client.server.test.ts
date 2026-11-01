import { describe, expect, it, vi } from "vitest"

vi.mock("@tanstack/react-start/server", () => ({ getCookie: vi.fn() }))
vi.mock("@/config/env.server", () => ({
  APP_API_TARGET: "https://api.example.test/api/v1",
  APP_DEV_SECRET: "",
}))

import {
  filterForwardHeaders,
  isSafeBackendPath,
  resolveTargetUrl,
} from "./backend-client.server"

describe("resolveTargetUrl", () => {
  it("appends the path to API_PROXY_TARGET", () => {
    expect(resolveTargetUrl(["users"], "?pageNumber=1")).toBe(
      "https://api.example.test/api/v1/users?pageNumber=1"
    )
  })

  it("adds the leading `?` when missing", () => {
    expect(resolveTargetUrl(["users"], "keyword=a")).toBe(
      "https://api.example.test/api/v1/users?keyword=a"
    )
  })

  it("routes `/dev/*` to the api root, not to `/v1`", () => {
    expect(resolveTargetUrl(["dev", "flags", "list"], "")).toBe(
      "https://api.example.test/api/dev/flags/list"
    )
  })
})

describe("filterForwardHeaders", () => {
  it("drops hop-by-hop and browser cookie headers", () => {
    const filtered = filterForwardHeaders(
      new Headers({
        host: "localhost:3006",
        connection: "keep-alive",
        cookie: "app_accessToken=secret",
        "content-encoding": "gzip",
        "content-type": "application/json",
        "x-trace": "1",
      })
    )

    expect([...filtered.keys()].sort()).toEqual(["content-type", "x-trace"])
  })
})

describe("isSafeBackendPath", () => {
  it.each(["/users", "/auth/users", "/dev/flags"])("accepts %s", (path) => {
    expect(isSafeBackendPath(path)).toBe(true)
  })

  it.each([
    "users",
    "//evil.example/users",
    "https://evil.example",
    "/users/../admin",
    "/./users",
    "/users\\..\\admin",
    "/users\r\nX-Injected: 1",
  ])("rejects %j", (path) => {
    expect(isSafeBackendPath(path)).toBe(false)
  })
})
