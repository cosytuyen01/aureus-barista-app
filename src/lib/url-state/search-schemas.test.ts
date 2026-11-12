import { describe, expect, it } from "vitest"

import { getSortingStateParser } from "@/components/data-table/lib/parsers"

import {
  decodeSearch,
  encodeSearch,
  paginationParsers,
  parseAsArrayOf,
  parseAsInteger,
  parseAsString,
  parseAsStringLiteral,
  readParam,
} from "./search-schemas"
import { parseAsEntityId } from "./mobile-stack"

describe("encodeSearch (nuqs renderQueryString)", () => {
  it.each([
    [{ keyword: "nguyen van a" }, "?keyword=nguyen+van+a"],
    [{ keyword: "a+b&c#d" }, "?keyword=a%2Bb%26c%23d"],
    [{ keyword: "100%" }, "?keyword=100%25"],
    [{ keyword: `q"'<>\`` }, "?keyword=q%22%27%3C%3E%60"],
    // Percent-encoded where nuqs kept "Nguyễn": the browser shows and sends the
    // same URL either way, and the server must rebuild the request URL exactly.
    [{ keyword: "Nguyễn" }, "?keyword=Nguy%E1%BB%85n"],
    [{ status: "active,inactive" }, "?status=active,inactive"],
    [{ "a&b": "1" }, "?a%26b=1"],
    [{ pageNumber: 2, sortOrder: "asc" }, "?pageNumber=2&sortOrder=asc"],
    [{ keyword: undefined, pageNumber: null }, ""],
  ])("%j → %s", (search, expected) => {
    expect(encodeSearch(search)).toBe(expected)
  })

  it("keeps JSON params readable like nuqs did", () => {
    const sorting = getSortingStateParser<{ name: string }>().serialize([
      { id: "name", desc: true },
    ])
    expect(encodeSearch({ sort: sorting })).toBe(
      "?sort=[{%22id%22:%22name%22,%22desc%22:true}]"
    )
  })
})

describe("decodeSearch", () => {
  it("round-trips every encoded value", () => {
    const search = {
      keyword: `a b+c&d#e%f"g'h<i>j\`k,l Nguyễn`,
      sort: JSON.stringify([{ id: "name", desc: false }]),
      status: "x,y",
    }
    expect(decodeSearch(encodeSearch(search))).toEqual(search)
  })

  it("rebuilds a percent-encoded request search byte for byte", () => {
    const raw = "?keyword=%C4%91i%E1%BB%81u&pageSize=50"
    expect(encodeSearch(decodeSearch(raw))).toBe(raw)
  })

  it("keeps the first value of a repeated key (URLSearchParams.get)", () => {
    expect(decodeSearch("?page=2&page=3")).toEqual({ page: "2" })
  })

  it("decodes %20 and + as spaces", () => {
    expect(decodeSearch("keyword=a%20b+c")).toEqual({ keyword: "a b c" })
  })
})

describe("parsers", () => {
  it("parseAsInteger behaves like parseInt (nuqs)", () => {
    expect(parseAsInteger.parse("12")).toBe(12)
    expect(parseAsInteger.parse("12abc")).toBe(12)
    expect(parseAsInteger.parse("abc")).toBeNull()
    expect(parseAsInteger.serialize(2.6)).toBe("3")
  })

  it("parseAsStringLiteral rejects unknown values", () => {
    const parser = parseAsStringLiteral(["asc", "desc"] as const)
    expect(parser.parse("asc")).toBe("asc")
    expect(parser.parse("ASC")).toBeNull()
  })

  it("parseAsArrayOf escapes the separator inside items", () => {
    const parser = parseAsArrayOf(parseAsString)
    expect(parser.serialize(["a,b", "c"])).toBe("a%2Cb,c")
    expect(parser.parse("a%2Cb,c")).toEqual(["a,b", "c"])
    expect(parser.parse("")).toEqual([])
  })

  it("entity ids reject path-like input", () => {
    expect(parseAsEntityId.parse("TO-01")).toBe("TO-01")
    expect(parseAsEntityId.parse("../x")).toBeNull()
  })
})

describe("readParam + defaults", () => {
  const parsers = paginationParsers()

  it("falls back to null for invalid values, as nuqs did before its default", () => {
    expect(readParam("abc", parsers.pageNumber)).toBeNull()
    expect(readParam(undefined, parsers.pageNumber)).toBeNull()
  })

  it("accepts typed values set through route navigation", () => {
    expect(readParam(3, parsers.pageNumber)).toBe(3)
  })

  it("exposes the defaults the URL omits", () => {
    expect([
      parsers.pageNumber.defaultValue,
      parsers.pageSize.defaultValue,
      parsers.keyword.defaultValue,
      parsers.sortOrder.defaultValue,
    ]).toEqual([1, 20, "", "desc"])
  })
})
