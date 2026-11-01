import { SignJWT, type JWTPayload } from "jose"
import { beforeAll, describe, expect, it } from "vitest"

import { readAuthClaims, readAuthStateRoles } from "@/lib/auth/auth-claims"

const NAME_ID_CLAIM_URI =
  "http://schemas.xmlsoap.org/ws/2005/05/identity/claims/nameidentifier"

// readAuthClaims never verifies the signature, so a throwaway key is enough.
let signingKey: Uint8Array

beforeAll(() => {
  signingKey = crypto.getRandomValues(new Uint8Array(32))
})

function nowSeconds(): number {
  return Math.floor(Date.now() / 1000)
}

function signToken(payload: JWTPayload): Promise<string> {
  return new SignJWT(payload)
    .setProtectedHeader({ alg: "HS256" })
    .sign(signingKey)
}

function authState(roles: unknown): string {
  return JSON.stringify({ roles })
}

describe("readAuthClaims", () => {
  it("reads sub from the token and roles from authState", async () => {
    const token = await signToken({ sub: "user-1", exp: nowSeconds() + 600 })

    expect(readAuthClaims(token, authState(["User"]))).toEqual({
      sub: "user-1",
      roles: ["User"],
      primaryRole: "User",
    })
  })

  it("picks the highest-tier role as primary", async () => {
    const token = await signToken({ sub: "admin-1", exp: nowSeconds() + 600 })

    expect(readAuthClaims(token, authState(["User", "Admin"]))).toMatchObject({
      roles: ["User", "Admin"],
      primaryRole: "Admin",
    })
  })

  it("falls back to the .NET nameidentifier claim when sub is absent", async () => {
    const token = await signToken({
      [NAME_ID_CLAIM_URI]: "net-user",
      exp: nowSeconds() + 600,
    })

    expect(readAuthClaims(token, authState(["User"]))?.sub).toBe("net-user")
  })

  it("rejects an expired token", async () => {
    const token = await signToken({ sub: "user-1", exp: nowSeconds() - 60 })

    expect(readAuthClaims(token, authState(["User"]))).toBeNull()
  })

  it("tolerates small clock skew", async () => {
    const token = await signToken({ sub: "user-1", exp: nowSeconds() - 1 })

    expect(readAuthClaims(token, authState(["User"]))).not.toBeNull()
  })

  it.each([
    ["missing authState", undefined],
    ["authState without roles", JSON.stringify({ userId: "user-1" })],
    ["empty roles", authState([])],
    ["unknown role only", authState(["Guest"])],
    ["malformed authState", "{not-json"],
  ])("rejects %s", async (_label, raw) => {
    const token = await signToken({ sub: "user-1", exp: nowSeconds() + 600 })

    expect(readAuthClaims(token, raw)).toBeNull()
  })

  it("rejects a token without a subject", async () => {
    const token = await signToken({ exp: nowSeconds() + 600 })

    expect(readAuthClaims(token, authState(["User"]))).toBeNull()
  })

  it("rejects a value that is not a JWT", () => {
    expect(readAuthClaims("not-a-jwt", authState(["User"]))).toBeNull()
  })
})

describe("readAuthStateRoles", () => {
  it("keeps only string roles", () => {
    expect(readAuthStateRoles(authState(["Admin", 42, null, "User"]))).toEqual(
      ["Admin", "User"]
    )
  })

  it.each([null, undefined, "", "[]", "null", authState("Admin")])(
    "returns an empty list for %j",
    (raw) => {
      expect(readAuthStateRoles(raw)).toEqual([])
    }
  )
})
