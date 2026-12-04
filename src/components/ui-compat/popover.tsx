import * as React from "react"
import { Popover as PopoverPrimitive } from "@base-ui/react/popover"
import { cn } from "@/lib/utils"

import {
  focusHandoff,
  useOverlayEventsRoot,
  useRegisterOverlayEvents,
  type OverlayEvents,
} from "./overlay-events"
import { asChildProps, Slot } from "./slot"

type PopoverAnchorContextValue = {
  anchor: HTMLElement | null
  setAnchor: (element: HTMLElement | null) => void
}

const PopoverAnchorContext =
  React.createContext<PopoverAnchorContextValue | null>(null)

function Popover({
  onOpenChange,
  ...props
}: Omit<PopoverPrimitive.Root.Props, "onOpenChange" | "children"> & {
  children?: React.ReactNode
  onOpenChange?(open: boolean): void
}) {
  const [anchor, setAnchor] = React.useState<HTMLElement | null>(null)
  const anchorValue = React.useMemo(() => ({ anchor, setAnchor }), [anchor])
  const { events, handleOpenChange, Provider } =
    useOverlayEventsRoot(onOpenChange)

  return (
    <Provider value={events}>
      <PopoverAnchorContext.Provider value={anchorValue}>
        <PopoverPrimitive.Root
          data-slot="popover"
          onOpenChange={handleOpenChange}
          {...props}
        />
      </PopoverAnchorContext.Provider>
    </Provider>
  )
}

function PopoverTrigger({
  asChild,
  children,
  ...props
}: PopoverPrimitive.Trigger.Props & { asChild?: boolean }) {
  return (
    <PopoverPrimitive.Trigger
      data-slot="popover-trigger"
      {...asChildProps(asChild, children)}
      {...props}
    />
  )
}

/**
 * Positions the content against this element instead of a trigger (Radix
 * `Popover.Anchor`); popovers that open from code, such as grid cell editors,
 * have no trigger.
 */
function PopoverAnchor({
  asChild,
  ...props
}: React.ComponentProps<"div"> & { asChild?: boolean }) {
  const context = React.useContext(PopoverAnchorContext)
  const Comp = asChild ? Slot : "div"
  return (
    <Comp
      data-slot="popover-anchor"
      ref={context?.setAnchor}
      {...props}
    />
  )
}

function PopoverContent({
  className,
  align = "center",
  alignOffset = 0,
  side = "bottom",
  sideOffset = 4,
  onOpenAutoFocus,
  onCloseAutoFocus,
  onEscapeKeyDown,
  onInteractOutside,
  onPointerDownOutside,
  ...props
}: PopoverPrimitive.Popup.Props &
  Pick<
    PopoverPrimitive.Positioner.Props,
    "align" | "alignOffset" | "side" | "sideOffset"
  > &
  OverlayEvents & {
    onOpenAutoFocus?: (event: Event) => void
    onCloseAutoFocus?: (event: Event) => void
  }) {
  const anchorContext = React.useContext(PopoverAnchorContext)
  useRegisterOverlayEvents({
    onEscapeKeyDown,
    onInteractOutside,
    onPointerDownOutside,
  })

  return (
    <PopoverPrimitive.Portal>
      <PopoverPrimitive.Positioner
        align={align}
        alignOffset={alignOffset}
        side={side}
        sideOffset={sideOffset}
        anchor={anchorContext?.anchor ?? undefined}
        className="isolate z-100"
      >
        <PopoverPrimitive.Popup
          data-slot="popover-content"
          initialFocus={focusHandoff(onOpenAutoFocus)}
          finalFocus={focusHandoff(onCloseAutoFocus)}
          className={cn(
            "z-100 flex w-72 origin-(--transform-origin) flex-col gap-4 rounded-lg bg-popover p-2.5 text-xs text-popover-foreground shadow-md ring-1 ring-foreground/10 outline-hidden duration-100 data-[side=bottom]:slide-in-from-top-2 data-[side=inline-end]:slide-in-from-left-2 data-[side=inline-start]:slide-in-from-right-2 data-[side=left]:slide-in-from-right-2 data-[side=right]:slide-in-from-left-2 data-[side=top]:slide-in-from-bottom-2 data-open:animate-in data-open:fade-in-0 data-open:zoom-in-95 data-closed:animate-out data-closed:fade-out-0 data-closed:zoom-out-95",
            className
          )}
          {...props}
        />
      </PopoverPrimitive.Positioner>
    </PopoverPrimitive.Portal>
  )
}

function PopoverHeader({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="popover-header"
      className={cn("flex flex-col gap-1 text-xs", className)}
      {...props}
    />
  )
}

function PopoverTitle({ className, ...props }: PopoverPrimitive.Title.Props) {
  return (
    <PopoverPrimitive.Title
      data-slot="popover-title"
      className={cn("text-sm font-medium", className)}
      {...props}
    />
  )
}

function PopoverDescription({
  className,
  ...props
}: PopoverPrimitive.Description.Props) {
  return (
    <PopoverPrimitive.Description
      data-slot="popover-description"
      className={cn("text-muted-foreground", className)}
      {...props}
    />
  )
}

export {
  Popover,
  PopoverAnchor,
  PopoverContent,
  PopoverDescription,
  PopoverHeader,
  PopoverTitle,
  PopoverTrigger,
}
