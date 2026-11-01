import * as React from "react"

/**
 * Radix overlay events on top of Base UI. Radix lets `Content` veto dismissal
 * (`onEscapeKeyDown`, `onInteractOutside`) and take over focus handling
 * (`onOpenAutoFocus`, `onCloseAutoFocus`); Base UI reports dismissal through the
 * root's `onOpenChange` details and takes focus targets as props. The root
 * wrapper owns a ref that its content registers into.
 */

export type OverlayEvents = {
  onEscapeKeyDown?: (event: KeyboardEvent) => void
  onInteractOutside?: (event: Event) => void
  onPointerDownOutside?: (event: Event) => void
}

/** Subset of Base UI's change event details this layer relies on. */
type DismissDetails = {
  reason: string
  event: Event
  isCanceled: boolean
  cancel: () => void
}

const OverlayEventsContext =
  React.createContext<React.RefObject<OverlayEvents> | null>(null)

/**
 * Returns the `onOpenChange` to give the Base UI root (it applies the content's
 * vetoes, then reports `open` alone, as Radix does) and the provider for it.
 */
export function useOverlayEventsRoot(
  onOpenChange?: (open: boolean) => void
) {
  const events = React.useRef<OverlayEvents>({})

  const handleOpenChange = React.useCallback(
    (open: boolean, details: DismissDetails) => {
      if (!open) {
        const current = events.current
        const veto =
          details.reason === "escape-key"
            ? current.onEscapeKeyDown
            : details.reason === "outside-press"
              ? (current.onInteractOutside ?? current.onPointerDownOutside)
              : undefined
        if (veto) {
          veto(details.event as KeyboardEvent)
          if (details.event.defaultPrevented) details.cancel()
        }
      }
      if (!details.isCanceled) onOpenChange?.(open)
    },
    [onOpenChange]
  )

  return { events, handleOpenChange, Provider: OverlayEventsContext.Provider }
}

/** Content side: hand the latest handlers to the root. */
export function useRegisterOverlayEvents(events: OverlayEvents) {
  const ref = React.useContext(OverlayEventsContext)
  React.useLayoutEffect(() => {
    if (ref) ref.current = events
  })
}

/**
 * Radix `onOpenAutoFocus` / `onCloseAutoFocus` → Base UI `initialFocus` /
 * `finalFocus`: the handler may `preventDefault()` to take over focus, in which
 * case Base UI must not move it.
 */
export function focusHandoff(
  handler: ((event: Event) => void) | undefined
): (() => boolean) | undefined {
  if (!handler) return undefined
  return () => {
    const event = new Event("focus-handoff", { cancelable: true })
    handler(event)
    return !event.defaultPrevented
  }
}
