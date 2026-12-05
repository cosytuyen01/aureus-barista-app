import { createElement, Children, isValidElement, type ReactNode } from "react"
import { renderToStaticMarkup } from "react-dom/server"
import { describe, expect, it, vi } from "vitest"

import { InfiniteScrollFooter } from "./infinite-scroller"

const defaults = {
  itemCount: 1,
  hasNextPage: true,
  isFetchingNextPage: false,
  isFetchNextPageError: false,
  onFetchMore: () => {},
}

function retryAction(node: ReactNode): (() => void) | undefined {
  for (const child of Children.toArray(node)) {
    if (!isValidElement<{ children?: ReactNode; onClick?: () => void }>(child))
      continue
    if (child.props.onClick) return child.props.onClick
    const nested = retryAction(child.props.children)
    if (nested) return nested
  }
}

describe("infinite list recovery", () => {
  it("offers a retry even when the failed list is too short to scroll", () => {
    const onFetchMore = vi.fn()
    const footer = InfiniteScrollFooter({
      ...defaults,
      isFetchNextPageError: true,
      onFetchMore,
    })
    const html = renderToStaticMarkup(footer)
    expect(html).toContain("<button")
    expect(html).toContain('type="button"')
    const retry = retryAction(footer)
    expect(retry).toBeDefined()
    retry?.()
    expect(onFetchMore).toHaveBeenCalledOnce()
  })

  it("does not offer another retry while the next page is being requested", () => {
    const footer = InfiniteScrollFooter({
      ...defaults,
      isFetchingNextPage: true,
      isFetchNextPageError: true,
    })
    expect(retryAction(footer)).toBeUndefined()
  })

  it("shows the completion label only after the last page", () => {
    const render = (hasNextPage: boolean) =>
      renderToStaticMarkup(
        createElement(InfiniteScrollFooter, {
          ...defaults,
          hasNextPage,
          endLabel: "All rows loaded",
        })
      )
    expect(render(true)).not.toContain("All rows loaded")
    expect(render(false)).toContain("All rows loaded")
  })
})
