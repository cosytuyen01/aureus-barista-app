import { useRouterState } from "@tanstack/react-router"
import { useEffect, useState } from "react"

/** Fast navigations finish before this delay, so the bar never flashes. */
const SHOW_DELAY_MS = 120

/** Thin top bar while the router resolves a navigation (loaders, lazy chunks). */
export function RouterProgressBar() {
  const isPending = useRouterState({ select: (s) => s.status === "pending" })

  // Mounting per navigation resets the delay without syncing state in an effect.
  return isPending ? <DelayedProgressBar /> : null
}

function DelayedProgressBar() {
  const [isVisible, setIsVisible] = useState(false)

  useEffect(() => {
    const timer = window.setTimeout(() => setIsVisible(true), SHOW_DELAY_MS)
    return () => window.clearTimeout(timer)
  }, [])

  if (!isVisible) return null

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-x-0 top-0 z-[1600] h-0.5 overflow-hidden bg-primary/20"
    >
      <div className="h-full w-1/4 bg-primary motion-safe:animate-table-progress motion-reduce:w-full" />
    </div>
  )
}
