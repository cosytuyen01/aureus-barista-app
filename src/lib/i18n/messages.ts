import { m } from "@/paraglide/messages"
import { getLocale } from "@/paraglide/runtime"

type MessageInputs = Record<string, string | number>
type MessageFunction = (inputs?: MessageInputs) => string

const messagesByKey = m as unknown as Record<
  string,
  MessageFunction | undefined
>

/**
 * Message by a key built at runtime (`nav.${labelKey}`, error keys thrown by
 * services). `undefined` when no such message exists, so callers keep their
 * own fallback. Static keys should call `m["…"]()` directly (type-checked).
 */
export function lookupMessage(
  key: string,
  inputs?: MessageInputs
): string | undefined {
  return messagesByKey[key]?.(inputs ?? {})
}

/**
 * Every message under `prefix`, keyed by the rest of the key
 * (`messagesWithPrefix("landing.nav.")` → `{ login, primaryNav, … }`). For
 * config-driven lookups such as nav `labelKey`; messages with inputs render
 * with none.
 */
export function messagesWithPrefix(prefix: string): Record<string, string> {
  const out: Record<string, string> = {}
  for (const [key, message] of Object.entries(messagesByKey)) {
    if (message && key.startsWith(prefix))
      out[key.slice(prefix.length)] = message({})
  }
  return out
}

/** Inputs that render each placeholder as itself, so a template keeps `{name}`. */
const PLACEHOLDER_INPUTS = new Proxy(
  {},
  { get: (_, key) => (typeof key === "string" ? `{${key}}` : undefined) }
) as MessageInputs

/**
 * Shape of a dictionary subtree rebuilt from messages: nested objects and
 * arrays of strings. Untyped on purpose — the old JSON types are gone and the
 * subtree is read like the dictionary was.
 */
export type MessageTree = any // eslint-disable-line @typescript-eslint/no-explicit-any

const trees = new Map<string, MessageTree>()

/** Index keys (`0`, `1`, …) back into arrays, as the dictionary JSON had them. */
function restoreArrays(node: MessageTree): MessageTree {
  if (typeof node !== "object" || node === null) return node
  const keys = Object.keys(node)
  for (const key of keys) node[key] = restoreArrays(node[key])
  const isList =
    keys.length > 0 && keys.every((key, index) => key === String(index))
  return isList ? keys.map((key) => node[key]) : node
}

/**
 * The messages under `prefix` with the dictionary's former shape: objects,
 * arrays (index keys) and strings, placeholders left as `{name}` for a later
 * fill. For subtrees passed around as values (labels props, `.map` over FAQ
 * items, computed keys). Cached per locale and prefix.
 */
export function messageTree(prefix: string): MessageTree {
  const cacheKey = `${getLocale()}:${prefix}`
  const cached = trees.get(cacheKey)
  if (cached) return cached

  const root: MessageTree = {}
  const dotted = `${prefix}.`
  for (const [key, message] of Object.entries(messagesByKey)) {
    if (!message || !key.startsWith(dotted)) continue
    const path = key.slice(dotted.length).split(".")
    let node = root
    for (const [index, segment] of path.entries()) {
      if (index === path.length - 1) node[segment] = message(PLACEHOLDER_INPUTS)
      else node = node[segment] ??= {}
    }
  }
  const tree = restoreArrays(root)
  trees.set(cacheKey, tree)
  return tree
}

/**
 * Fills `{name}` placeholders in a text that is not a message key (labels
 * received as props, templates from `messageTree`). Unknown names stay as
 * they are, like the old `useT().t`.
 */
export function formatMessage(
  template: string,
  inputs?: MessageInputs
): string {
  if (!inputs) return template
  return template.replace(/\{(\w+)\}/g, (_, key: string) =>
    String(inputs[key] ?? `{${key}}`)
  )
}

export { m }
