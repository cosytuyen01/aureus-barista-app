import { Link } from "@tanstack/react-router"
import type { ComponentProps } from "react"

type RouterLinkProps = ComponentProps<typeof Link>

export type AppLinkProps = Omit<
  RouterLinkProps,
  "to" | "href" | "search" | "hash" | "params"
> & {
  /** Same-origin path such as `/users?page=2#top`, typically from nav config. */
  href: string
}

/** Scheme (`https:`, `mailto:`, `javascript:`) or protocol-relative (`//host`). */
const EXTERNAL_HREF = /^(?:[a-z][a-z\d+.-]*:|\/\/)/i

/**
 * Router `Link` for string hrefs (config-driven menus), so call sites need no
 * route-type casts. External URLs are refused: render a plain `<a>` for them.
 */
export function AppLink({ href, ...props }: AppLinkProps) {
  if (EXTERNAL_HREF.test(href)) {
    throw new Error(
      `AppLink only handles same-origin paths; render <a> for "${href}"`
    )
  }

  // Hash-only hrefs (`#`, `#section`) stay on the current page.
  if (href.startsWith("#")) {
    return (
      <Link
        {...(props as Omit<RouterLinkProps, "to">)}
        to={"." as never}
        hash={href.slice(1) || undefined}
      />
    )
  }

  const url = new URL(href, "http://app.invalid")
  const search = Object.fromEntries(url.searchParams)

  return (
    <Link
      {...(props as Omit<RouterLinkProps, "to">)}
      to={url.pathname as never}
      search={(Object.keys(search).length ? search : undefined) as never}
      hash={url.hash ? url.hash.slice(1) : undefined}
    />
  )
}
