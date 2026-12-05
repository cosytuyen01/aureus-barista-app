import * as React from "react"
import { Dialog as DialogPrimitive } from "@base-ui/react/dialog"
import AppHugeIcon from "@/components/general/app-huge-icon"
import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"
import { m } from "@/lib/i18n"
import {
  focusHandoff,
  useRegisterOverlayEvents,
  type OverlayEvents,
} from "@/components/ui/overlay-events"

/** App dialogs retain their backdrop when nested inside a sheet. Shadcn primitives stay untouched. */
export function AppDialogContent({
  className,
  children,
  showCloseButton = true,
  overlayClassName,
  onOpenAutoFocus,
  onCloseAutoFocus,
  onEscapeKeyDown,
  onInteractOutside,
  onPointerDownOutside,
  ...props
}: DialogPrimitive.Popup.Props &
  OverlayEvents & {
    /** Keep backdrop and popup layers in sync for nested dialogs. */
    overlayClassName?: string
    showCloseButton?: boolean
    onOpenAutoFocus?: (event: Event) => void
    onCloseAutoFocus?: (event: Event) => void
  }) {
  useRegisterOverlayEvents({
    onEscapeKeyDown,
    onInteractOutside,
    onPointerDownOutside,
  })

  return (
    <DialogPrimitive.Portal>
      <DialogPrimitive.Backdrop
        forceRender
        data-slot="dialog-overlay"
        className={cn(
          "fixed inset-0 isolate z-100 bg-black/80 duration-100 supports-backdrop-filter:backdrop-blur-xs data-open:animate-in data-open:fade-in-0 data-closed:animate-out data-closed:fade-out-0",
          overlayClassName
        )}
      />
      <DialogPrimitive.Popup
        data-app-dialog=""
        data-slot="dialog-content"
        initialFocus={focusHandoff(onOpenAutoFocus)}
        finalFocus={focusHandoff(onCloseAutoFocus)}
        className={cn(
          "fixed top-1/2 left-1/2 z-[101] grid w-full max-w-[calc(100%-2rem)] -translate-x-1/2 -translate-y-1/2 gap-4 rounded-xl bg-popover p-4 text-xs/relaxed text-popover-foreground ring-1 ring-foreground/10 duration-100 outline-none sm:max-w-sm data-open:animate-in data-open:fade-in-0 data-open:zoom-in-95 data-closed:animate-out data-closed:fade-out-0 data-closed:zoom-out-95",
          className
        )}
        {...props}
      >
        {children}
        {showCloseButton && (
          <DialogPrimitive.Close
            data-slot="dialog-close"
            render={
              <Button
                variant="ghost"
                className="absolute top-2 right-2"
                size="icon-lg"
              />
            }
          >
            <AppHugeIcon icon="Cancel01Icon" />
            <span className="sr-only">{m["common.close"]()}</span>
          </DialogPrimitive.Close>
        )}
      </DialogPrimitive.Popup>
    </DialogPrimitive.Portal>
  )
}
