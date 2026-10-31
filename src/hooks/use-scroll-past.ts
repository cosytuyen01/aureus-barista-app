'use client'

import { useEffect, useState, type RefObject } from 'react'

/**
 * Tìm ancestor thực sự cuộn (overflow auto/scroll + có thể scroll).
 * Bỏ qua `overflow: auto` nhưng không scroll được (vd. clip chỉ chiều ngang).
 */
function findScrollParent(el: HTMLElement | null): HTMLElement | Window {
  let node: HTMLElement | null = el?.parentElement ?? null
  while (node) {
    const { overflowY } = getComputedStyle(node)
    const canScroll =
      (overflowY === 'auto' || overflowY === 'scroll' || overflowY === 'overlay') &&
      node.scrollHeight > node.clientHeight + 1
    if (canScroll) return node
    node = node.parentElement
  }
  return window
}

/**
 * `true` khi đã cuộn quá `offset` px trên scroll container gần nhất.
 * Gắn `sentinelRef` vào phần tử sticky/header để suy ra scroll parent.
 */
export function useScrollPast(offset = 8, sentinelRef?: RefObject<HTMLElement | null>) {
  const [scrolled, setScrolled] = useState(false)

  useEffect(() => {
    const sentinel = sentinelRef?.current ?? null
    const root = findScrollParent(sentinel)

    const readY = () =>
      root === window ? window.scrollY || document.documentElement.scrollTop : (root as HTMLElement).scrollTop

    const onScroll = () => setScrolled(readY() > offset)
    onScroll()

    root.addEventListener('scroll', onScroll, { passive: true })
    return () => root.removeEventListener('scroll', onScroll)
  }, [offset, sentinelRef])

  return scrolled
}
