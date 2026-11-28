/**
 * Primitive `Sheet` — bản RIÊNG cho hệ `AppSheet`, tách khỏi `components/ui/sheet.tsx`.
 *
 * Vì sao không dùng chung `ui/sheet.tsx`: file đó là output shadcn gốc, mỗi lần
 * cài lại sẽ bị ghi đè. `AppSheet` dùng bản riêng ở đây, chỉ khác bản chuẩn ở:
 *   - `SheetContent` nhận `hideOverlay` để bỏ lớp overlay riêng của sheet
 *     (dùng khi nhiều sheet chồng nhau, chỉ vẽ MỘT overlay dùng chung);
 *   - `zIndex` theo thứ tự mở và class animation giữ như trước.
 *
 * Gốc (`Sheet`, `SheetTrigger`, `SheetClose`) lấy từ `ui-compat/sheet`: API kiểu
 * Radix trên Base UI Dialog — `onOpenChange` một tham số và các sự kiện
 * `onEscapeKeyDown`/`onInteractOutside`/`onOpenAutoFocus`/`onCloseAutoFocus`.
 */

import * as React from "react"
import { Dialog as SheetPrimitive } from "@base-ui/react/dialog"

import { cn } from "@/lib/utils"
import { Button } from "@/components/ui-compat/button"
import {
  focusHandoff,
  useRegisterOverlayEvents,
  type OverlayEvents,
} from "@/components/ui-compat/overlay-events"
import { Sheet, SheetClose, SheetTrigger } from "@/components/ui-compat/sheet"
import AppHugeIcon from "@/components/general/app-huge-icon"

function SheetPortal({ ...props }: SheetPrimitive.Portal.Props) {
  return <SheetPrimitive.Portal data-slot="sheet-portal" {...props} />
}

function SheetOverlay({ className, ...props }: SheetPrimitive.Backdrop.Props) {
  return (
    <SheetPrimitive.Backdrop
      data-slot="sheet-overlay"
      className={cn(
        "fixed inset-0 z-50 bg-black/80 duration-100 supports-backdrop-filter:backdrop-blur-xs data-open:animate-in data-open:fade-in-0 data-closed:animate-out data-closed:fade-out-0",
        className
      )}
      {...props}
    />
  )
}

function SheetContent({
  className,
  children,
  side = "right",
  showCloseButton = true,
  hideOverlay = false,
  zIndex,
  style,
  onOpenAutoFocus,
  onCloseAutoFocus,
  onEscapeKeyDown,
  onInteractOutside,
  onPointerDownOutside,
  ...props
}: SheetPrimitive.Popup.Props &
  OverlayEvents & {
    side?: "top" | "right" | "bottom" | "left"
    showCloseButton?: boolean
    /**
     * Bỏ overlay riêng của sheet này — dùng khi nhiều sheet chồng nhau và cần
     * MỘT lớp overlay dùng chung (xem `AppSheetStackHost`). Mặc định `false`.
     */
    hideOverlay?: boolean
    /**
     * `z-index` cho content. Mặc định `z-50` (như lớp trong class).
     *
     * Sheet chồng nhau cần z-index theo THỨ TỰ MỞ, không theo thứ tự mount
     * portal — truyền giá trị số để đặt bằng inline style (thắng mọi class).
     */
    zIndex?: number
    onOpenAutoFocus?: (event: Event) => void
    onCloseAutoFocus?: (event: Event) => void
  }) {
  useRegisterOverlayEvents({ onEscapeKeyDown, onInteractOutside, onPointerDownOutside })

  return (
    <SheetPortal>
      {!hideOverlay && <SheetOverlay />}
      <SheetPrimitive.Popup
        data-slot="sheet-content"
        data-side={side}
        initialFocus={focusHandoff(onOpenAutoFocus)}
        finalFocus={focusHandoff(onCloseAutoFocus)}
        style={zIndex != null ? { ...(style as React.CSSProperties), zIndex } : style}
        className={cn(
          "fixed z-50 flex flex-col bg-popover bg-clip-padding text-xs/relaxed text-popover-foreground shadow-lg transition duration-200 ease-in-out data-[side=bottom]:inset-x-0 data-[side=bottom]:bottom-0 data-[side=bottom]:h-auto data-[side=bottom]:border-t data-[side=left]:inset-y-0 data-[side=left]:left-0 data-[side=left]:h-full data-[side=left]:w-3/4 data-[side=left]:border-r data-[side=right]:inset-y-0 data-[side=right]:right-0 data-[side=right]:h-full data-[side=right]:w-3/4 data-[side=right]:border-l data-[side=top]:inset-x-0 data-[side=top]:top-0 data-[side=top]:h-auto data-[side=top]:border-b data-[side=left]:sm:max-w-sm data-[side=right]:sm:max-w-sm data-open:animate-in data-open:fade-in-0 data-[side=bottom]:data-open:slide-in-from-bottom-10 data-[side=left]:data-open:slide-in-from-left-10 data-[side=right]:data-open:slide-in-from-right-10 data-[side=top]:data-open:slide-in-from-top-10 data-closed:animate-out data-closed:fade-out-0 data-[side=bottom]:data-closed:slide-out-to-bottom-10 data-[side=left]:data-closed:slide-out-to-left-10 data-[side=right]:data-closed:slide-out-to-right-10 data-[side=top]:data-closed:slide-out-to-top-10",
          className
        )}
        {...props}
      >
        {children}
        {showCloseButton && (
          <SheetPrimitive.Close
            data-slot="sheet-close"
            render={
              <Button variant="ghost" className="absolute top-0.5 right-2" size="icon-lg" />
            }
          >
            <AppHugeIcon icon="Cancel01Icon" />
            <span className="sr-only">Close</span>
          </SheetPrimitive.Close>
        )}
      </SheetPrimitive.Popup>
    </SheetPortal>
  )
}

function SheetHeader({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="sheet-header"
      className={cn("flex flex-col gap-1.5 p-6", className)}
      {...props}
    />
  )
}

function SheetFooter({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="sheet-footer"
      className={cn("mt-auto flex flex-col gap-2 p-6", className)}
      {...props}
    />
  )
}

function SheetTitle({
  className,
  ...props
}: SheetPrimitive.Title.Props) {
  return (
    <SheetPrimitive.Title
      data-slot="sheet-title"
      className={cn("text-sm font-medium text-foreground", className)}
      {...props}
    />
  )
}

function SheetDescription({
  className,
  ...props
}: SheetPrimitive.Description.Props) {
  return (
    <SheetPrimitive.Description
      data-slot="sheet-description"
      className={cn("text-xs/relaxed text-muted-foreground", className)}
      {...props}
    />
  )
}

export {
  Sheet,
  SheetTrigger,
  SheetClose,
  SheetContent,
  SheetHeader,
  SheetFooter,
  SheetTitle,
  SheetDescription,
  SheetOverlay,
  SheetPortal,
}
