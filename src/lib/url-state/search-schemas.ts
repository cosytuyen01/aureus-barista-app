/**
 * URL search state without nuqs: parsers, defaults and the query-string
 * encoding, ported from nuqs 2.9.5 so every URL the app produced before
 * (bookmarks, shared admin links) parses and serialises byte-for-byte the same.
 *
 * Pure module (no React): the router uses `decodeSearch`/`encodeSearch` as its
 * `parseSearch`/`stringifySearch`, hooks in `use-search-state.ts` use the
 * parsers, and route `validateSearch` functions read params with `readParam`.
 */

export type SearchHistory = "push" | "replace"

export interface SearchStateOptions {
  history?: SearchHistory
  /** Drop the key from the URL when the value equals the default (nuqs default: true). */
  clearOnDefault?: boolean
  /** Scroll to the top after the update (nuqs default: false). */
  scroll?: boolean
}

export interface SearchParser<T> {
  parse: (raw: string) => T | null
  serialize: (value: T) => string
  eq: (a: T, b: T) => boolean
  options: SearchStateOptions
  withOptions: (options: SearchStateOptions) => SearchParser<T>
  withDefault: (defaultValue: T) => SearchParserWithDefault<T>
}

export interface SearchParserWithDefault<T> extends SearchParser<T> {
  defaultValue: T
  withOptions: (options: SearchStateOptions) => SearchParserWithDefault<T>
}

export type AnySearchParser = SearchParser<any> // eslint-disable-line @typescript-eslint/no-explicit-any

export type SearchParserValue<P> =
  P extends SearchParserWithDefault<infer T>
    ? T
    : P extends SearchParser<infer T>
      ? T | null
      : never

function buildParser<T>(
  base: Pick<SearchParser<T>, "parse" | "serialize" | "eq">,
  options: SearchStateOptions
): SearchParser<T> {
  return {
    ...base,
    options,
    withOptions: (next) => buildParser(base, { ...options, ...next }),
    withDefault: (defaultValue) => withDefault(base, options, defaultValue),
  }
}

function withDefault<T>(
  base: Pick<SearchParser<T>, "parse" | "serialize" | "eq">,
  options: SearchStateOptions,
  defaultValue: T
): SearchParserWithDefault<T> {
  return {
    ...buildParser(base, options),
    defaultValue,
    withOptions: (next) => withDefault(base, { ...options, ...next }, defaultValue),
  }
}

export function createSearchParser<T>(definition: {
  parse: (raw: string) => T | null
  serialize: (value: T) => string
  eq?: (a: T, b: T) => boolean
}): SearchParser<T> {
  return buildParser(
    {
      parse: definition.parse,
      serialize: definition.serialize,
      eq: definition.eq ?? ((a, b) => a === b),
    },
    {}
  )
}

// ─── Parsers (same parse/serialize as nuqs) ──────────────────────────────────

export const parseAsString = createSearchParser<string>({
  parse: (raw) => raw,
  serialize: (value) => value,
})

export const parseAsInteger = createSearchParser<number>({
  parse: (raw) => {
    const int = parseInt(raw)
    return int == int ? int : null
  },
  serialize: (value) => "" + Math.round(value),
})

export function parseAsStringLiteral<const T extends string>(
  validValues: readonly T[]
): SearchParser<T> {
  return createSearchParser<T>({
    parse: (raw) => (validValues.includes(raw as T) ? (raw as T) : null),
    serialize: String,
  })
}

export const parseAsStringEnum = parseAsStringLiteral

/** Items joined by `separator`; a separator inside an item is percent-encoded. */
export function parseAsArrayOf<T>(
  itemParser: Pick<SearchParser<T>, "parse" | "serialize" | "eq">,
  separator = ","
): SearchParser<T[]> {
  const encodedSeparator = encodeURIComponent(separator)
  return createSearchParser<T[]>({
    parse: (raw) => {
      if (raw === "") return []
      return raw
        .split(separator)
        .map((item) => itemParser.parse(item.replaceAll(encodedSeparator, separator)))
        .filter((value): value is T => value !== null && value !== undefined)
    },
    serialize: (values) =>
      values
        .map((value) => itemParser.serialize(value).replaceAll(separator, encodedSeparator))
        .join(separator),
    eq: (a, b) =>
      a === b ||
      (a.length === b.length && a.every((value, index) => itemParser.eq(value, b[index] as T))),
  })
}

// ─── Query string encoding (nuqs `renderQueryString`) ────────────────────────

/**
 * Non-ASCII is percent-encoded, unlike nuqs. Browsers send and expose it that
 * way anyway (`location.href`), so the visible URL is unchanged; on the server
 * the router compares the request URL with the one it rebuilds from the parsed
 * search, and a raw `đ` there never matched the encoded request — every
 * Vietnamese keyword in a loaded URL looped on 307.
 */
function encodeNonAscii(text: string): string {
  return text.replace(/[^\x00-\x7F]+/g, (chars) => encodeURIComponent(chars))
}

function encodeQueryKey(key: string): string {
  return encodeNonAscii(
    key
      .replace(/#/g, "%23")
      .replace(/&/g, "%26")
      .replace(/\+/g, "%2B")
      .replace(/=/g, "%3D")
      .replace(/\?/g, "%3F")
  )
}

function encodeQueryValue(value: string): string {
  return value
    .replace(/%/g, "%25")
    .replace(/\+/g, "%2B")
    .replace(/ /g, "+")
    .replace(/#/g, "%23")
    .replace(/&/g, "%26")
    .replace(/"/g, "%22")
    .replace(/'/g, "%27")
    .replace(/`/g, "%60")
    .replace(/</g, "%3C")
    .replace(/>/g, "%3E")
    .replace(/[\x00-\x1F]/g, (char) => encodeURIComponent(char))
    .replace(/[^\x00-\x7F]+/g, (chars) => encodeURIComponent(chars))
}

/**
 * Value as it travels in the URL. Hooks write serialised strings; values set
 * through typed route navigation (numbers) are stringified here.
 */
export function toRawSearchValue(value: unknown): string | null {
  if (value === undefined || value === null) return null
  if (typeof value === "string") return value
  if (Array.isArray(value)) return value.map((item) => String(item)).join(",")
  if (typeof value === "object") return JSON.stringify(value)
  return String(value)
}

/** Router `stringifySearch`: keys keep their insertion order, empty search → "". */
export function encodeSearch(search: Record<string, unknown>): string {
  const parts: string[] = []
  for (const [key, value] of Object.entries(search)) {
    const raw = toRawSearchValue(value)
    if (raw === null) continue
    parts.push(`${encodeQueryKey(key)}=${encodeQueryValue(raw)}`)
  }
  return parts.length ? `?${parts.join("&")}` : ""
}

/** Router `parseSearch`: plain strings, first occurrence wins (as `URLSearchParams.get`). */
export function decodeSearch(searchStr: string): Record<string, string> {
  const params = new URLSearchParams(searchStr.startsWith("?") ? searchStr.slice(1) : searchStr)
  const search: Record<string, string> = {}
  for (const [key, value] of params) {
    if (!(key in search)) search[key] = value
  }
  return search
}

/** Typed value of one search param, or `null` when absent or invalid. */
export function readParam<T>(
  value: unknown,
  parser: Pick<SearchParser<T>, "parse">
): T | null {
  const raw = toRawSearchValue(value)
  return raw === null ? null : parser.parse(raw)
}

// ─── Shared list filters ─────────────────────────────────────────────────────

/**
 * Bộ parser chung cho các màn có phân trang server-side.
 *
 * BE `GET /<resource>` envelope dùng `pageNumber` (1-based) và `pageSize`
 * (mặc định 20, tối đa 100) — xem `docs/api/templates/TEMPLATE-CRUD.md` §4.
 *
 * Giá trị bằng mặc định không ghi lên URL (chia sẻ link không kẹp
 * `?pageNumber=1&pageSize=20`).
 */
export function paginationParsers() {
  return {
    pageNumber: parseAsInteger.withDefault(1),
    pageSize: parseAsInteger.withDefault(20),
    keyword: parseAsString.withDefault(""),
    sortBy: parseAsString.withDefault(""),
    sortOrder: parseAsStringEnum(["asc", "desc"] as const).withDefault("desc" as const),
  }
}
