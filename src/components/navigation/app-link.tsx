import { Link } from "@tanstack/react-router"
import type { AnchorHTMLAttributes, ComponentProps } from "react"

type RouterLinkProps = ComponentProps<typeof Link>

export type AppLinkProps = Omit<
  RouterLinkProps,
  "to" | "href" | "search" | "hash" | "params"
> & {
  /**
   * Same-origin path such as `/farms?page=2#top`, or an external
   * `http(s):`/`mailto:`/`tel:` URL — nav config and site config mix both.
   */
  href: string
}

/** Scheme (`https:`, `mailto:`, `javascript:`) or protocol-relative (`//host`). */
const EXTERNAL_HREF = /^(?:[a-z][a-z\d+.-]*:|\/\/)/i
const ALLOWED_EXTERNAL_HREF = /^(?:https?:|mailto:|tel:|\/\/)/i

/** Router-only props that must not leak onto a plain `<a>` as DOM attributes. */
const ROUTER_ONLY_PROPS = [
  "activeOptions",
  "activeProps",
  "disabled",
  "from",
  "hashScrollIntoView",
  "ignoreBlocker",
  "inactiveProps",
  "mask",
  "preload",
  "preloadDelay",
  "preloadIntentProximity",
  "reloadDocument",
  "replace",
  "resetScroll",
  "startTransition",
  "state",
  "unsafeRelative",
  "viewTransition",
] as const

function ExternalAnchor({
  href,
  props,
}: {
  href: string
  props: Record<string, unknown>
}) {
  const anchorProps = { ...props }
  for (const key of ROUTER_ONLY_PROPS) delete anchorProps[key]
  return (
    <a
      href={href}
      {...(anchorProps as AnchorHTMLAttributes<HTMLAnchorElement>)}
    />
  )
}

/**
 * Router `Link` for string hrefs (config-driven menus), so call sites need no
 * route-type casts. External URLs render a plain `<a>`, as `next/link` did;
 * any other scheme (`javascript:`, `data:`…) is refused.
 */
export function AppLink({ href, ...props }: AppLinkProps) {
  if (EXTERNAL_HREF.test(href)) {
    if (!ALLOWED_EXTERNAL_HREF.test(href)) {
      throw new Error(`AppLink refuses the URL scheme of "${href}"`)
    }
    return (
      <ExternalAnchor href={href} props={props as Record<string, unknown>} />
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
