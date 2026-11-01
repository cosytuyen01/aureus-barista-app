import { m } from "@/paraglide/messages"

type MessageInputs = Record<string, string | number>
type MessageFunction = (inputs?: MessageInputs) => string

const messagesByKey = m as unknown as Record<string, MessageFunction | undefined>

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
    if (message && key.startsWith(prefix)) out[key.slice(prefix.length)] = message({})
  }
  return out
}

export { m }
