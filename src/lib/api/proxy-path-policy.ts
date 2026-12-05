/**
 * Admin endpoints of the backend are reached only through server functions
 * that check the platform admin session; the generic proxy must never forward
 * them. Dot segments are refused because URL parsing would collapse
 * `x/../admin` into `admin` after this check. Segments are decoded once more
 * so an encoded `admin` (`%61dmin`) cannot slip through either.
 */
const BLOCKED_FIRST_SEGMENTS = new Set(["admin"])

export function isProxyPathAllowed(segments: readonly string[]): boolean {
  const decoded: string[] = []
  for (const segment of segments) {
    let value: string
    try {
      value = decodeURIComponent(segment)
    } catch {
      return false
    }
    if (
      value === "." ||
      value === ".." ||
      value.includes("/") ||
      value.includes("\\")
    ) {
      return false
    }
    decoded.push(value)
  }

  const first = decoded[0]?.toLowerCase()
  return !first || !BLOCKED_FIRST_SEGMENTS.has(first)
}
