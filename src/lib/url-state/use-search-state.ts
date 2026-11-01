import { useLocation, useRouter } from "@tanstack/react-router"
import { useCallback, useMemo } from "react"

import {
  decodeSearch,
  readParam,
  toRawSearchValue,
  type AnySearchParser,
  type SearchHistory,
  type SearchParserValue,
  type SearchStateOptions,
} from "./search-schemas"

type RouterInstance = ReturnType<typeof useRouter>

interface PendingWrite {
  patch: Map<string, string | null>
  push: boolean
  scroll: boolean
}

/**
 * Writes queued in the same tick (`setPage(1)` + `setFilters(...)`) land as one
 * navigation, as nuqs batched them; separate navigations would build on a
 * stale location and drop each other's keys.
 */
const pendingWrites = new WeakMap<RouterInstance, PendingWrite>()

/**
 * The URL as written, not `location.search`: a route's `validateSearch` fills
 * defaults into the latter, and writing those back would put
 * `?pageNumber=1` on a URL that never had it.
 */
function rawUrlSearch(router: RouterInstance): Record<string, string> {
  return decodeSearch(router.state.location.searchStr)
}

function flush(router: RouterInstance, pending: PendingWrite) {
  pendingWrites.delete(router)
  const search: Record<string, unknown> = rawUrlSearch(router)
  for (const [key, raw] of pending.patch) {
    if (raw === null) delete search[key]
    else search[key] = raw
  }
  void router.navigate({
    to: ".",
    search,
    replace: !pending.push,
    resetScroll: pending.scroll,
  } as never)
}

function queueWrite(
  router: RouterInstance,
  patch: Record<string, string | null>,
  history: SearchHistory,
  scroll: boolean
): Promise<void> {
  let pending = pendingWrites.get(router)
  if (!pending) {
    const created: PendingWrite = { patch: new Map(), push: false, scroll: false }
    pendingWrites.set(router, created)
    queueMicrotask(() => flush(router, created))
    pending = created
  }
  for (const [key, raw] of Object.entries(patch)) pending.patch.set(key, raw)
  if (history === "push") pending.push = true
  if (scroll) pending.scroll = true
  return Promise.resolve()
}

/** Raw value including a write still waiting in the queue. */
function currentRaw(router: RouterInstance, key: string): unknown {
  const pending = pendingWrites.get(router)
  if (pending?.patch.has(key)) return pending.patch.get(key)
  return rawUrlSearch(router)[key]
}

type ParserMap = Record<string, AnySearchParser>
type ValuesOf<M extends ParserMap> = { [K in keyof M]: SearchParserValue<M[K]> }
type PatchOf<M extends ParserMap> = Partial<{ [K in keyof M]: SearchParserValue<M[K]> | null }>

function valueOf(parser: AnySearchParser, raw: unknown) {
  const parsed = readParam(raw, parser)
  return parsed ?? ("defaultValue" in parser ? parser.defaultValue : null)
}

/**
 * Several URL search params as typed state, route-agnostic (reads the current
 * location, writes with `navigate({ replace })`). Same semantics as nuqs
 * `useQueryStates`: invalid values fall back to the default, defaults are
 * dropped from the URL unless `clearOnDefault: false`, `null` removes a key.
 */
export function useSearchStates<M extends ParserMap>(
  parsers: M,
  options: SearchStateOptions = {}
): readonly [
  ValuesOf<M>,
  (
    patch: PatchOf<M> | null | ((current: ValuesOf<M>) => PatchOf<M> | null),
    callOptions?: SearchStateOptions
  ) => Promise<void>,
] {
  const router = useRouter()
  const search = useLocation({ select: (location) => location.search }) as Record<
    string,
    unknown
  >

  const values = useMemo(() => {
    const out: Record<string, unknown> = {}
    for (const [key, parser] of Object.entries(parsers)) out[key] = valueOf(parser, search[key])
    return out as ValuesOf<M>
  }, [parsers, search])

  const setValues = useCallback(
    (
      patchOrUpdater: PatchOf<M> | null | ((current: ValuesOf<M>) => PatchOf<M> | null),
      callOptions: SearchStateOptions = {}
    ) => {
      let patch: PatchOf<M> | null
      if (typeof patchOrUpdater === "function") {
        const current: Record<string, unknown> = {}
        for (const [key, parser] of Object.entries(parsers)) {
          current[key] = valueOf(parser, currentRaw(router, key))
        }
        patch = patchOrUpdater(current as ValuesOf<M>)
      } else {
        patch = patchOrUpdater
      }

      // `null` clears every key this hook owns.
      const entries: Array<[string, unknown]> =
        patch === null
          ? Object.keys(parsers).map((key) => [key, null])
          : Object.entries(patch)

      const raw: Record<string, string | null> = {}
      let history: SearchHistory = callOptions.history ?? options.history ?? "replace"
      let scroll = callOptions.scroll ?? options.scroll ?? false

      for (const [key, value] of entries) {
        const parser = parsers[key]
        if (!parser || value === undefined) continue
        history = callOptions.history ?? parser.options.history ?? history
        scroll = callOptions.scroll ?? parser.options.scroll ?? scroll

        const clearOnDefault =
          callOptions.clearOnDefault ??
          parser.options.clearOnDefault ??
          options.clearOnDefault ??
          true
        const isDefault =
          value !== null && "defaultValue" in parser && parser.eq(value, parser.defaultValue)

        raw[key] =
          value === null || (clearOnDefault && isDefault)
            ? null
            : toRawSearchValue(parser.serialize(value))
      }

      return queueWrite(router, raw, history, scroll)
    },
    [options.clearOnDefault, options.history, options.scroll, parsers, router]
  )

  return [values, setValues] as const
}

/** One URL search param as typed state (nuqs `useQueryState`). */
export function useSearchState<P extends AnySearchParser>(
  key: string,
  parser: P
): readonly [
  SearchParserValue<P>,
  (
    value:
      | SearchParserValue<P>
      | null
      | ((current: SearchParserValue<P>) => SearchParserValue<P> | null),
    callOptions?: SearchStateOptions
  ) => Promise<void>,
] {
  const parsers = useMemo(() => ({ [key]: parser }), [key, parser])
  const [values, setValues] = useSearchStates(parsers)

  const setValue = useCallback(
    (
      value:
        | SearchParserValue<P>
        | null
        | ((current: SearchParserValue<P>) => SearchParserValue<P> | null),
      callOptions?: SearchStateOptions
    ) =>
      setValues(
        (current) => ({
          [key]:
            typeof value === "function"
              ? (value as (current: SearchParserValue<P>) => SearchParserValue<P> | null)(
                  current[key] as SearchParserValue<P>
                )
              : value,
        }),
        callOptions
      ),
    [key, setValues]
  )

  return [values[key] as SearchParserValue<P>, setValue] as const
}
