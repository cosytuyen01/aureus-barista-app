import { describe, expect, it } from "vitest"
import { compactQuery } from "./query-params"

describe("compactQuery", () => {
  it("omits absent filters while preserving zero and false", () => {
    expect(
      compactQuery({
        keyword: "",
        missing: undefined,
        empty: null,
        page: 0,
        active: false,
        name: "Ada",
      })
    ).toEqual({ page: 0, active: false, name: "Ada" })
  })

  it("returns no params for an empty request without mutating the input", () => {
    const params = { keyword: "", filterId: null }
    expect(compactQuery(params)).toBeUndefined()
    expect(params).toEqual({ keyword: "", filterId: null })
  })
})
