import { memo, useState, type ReactNode } from "react"
import { cn } from "@/lib/utils"
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetDescription,
  SheetFooter,
} from "@/components/ui/sheet"
import { ButtonApp } from "@/components/general"
import { AppHugeIcon } from "@/components/general"
import { Separator } from "../ui/separator"
import { AppTooltip } from "@/components/data-display"
import { useBreakpoint } from "@/hooks/use-breakpoint"

// ─── Types ───────────────────────────────────────────────────────────────────

export type AppSheetPlacement = "left" | "right" | "top" | "bottom"

/** Cặp đối xứng để nút đảo vị trí không nhảy trục. */
const OPPOSITE: Record<AppSheetPlacement, AppSheetPlacement> = {
  left: "right",
  right: "left",
  top: "bottom",
  bottom: "top",
}

const isVertical = (placement: AppSheetPlacement) =>
  placement === "top" || placement === "bottom"

/**
 * Dưới `md` mỗi nút trong footer chiếm phần bằng nhau (`flex-1`) — trên màn hẹp
 * hàng nút dồn phải khiến vùng chạm nhỏ và lệch về một bên, trong khi ngón cái
 * với tới giữa/đáy dễ hơn. `*:` chỉ nhắm con TRỰC TIẾP nên footer nào tự dựng
 * layout riêng (bọc trong một div) vẫn giữ nguyên cách sắp xếp của nó.
 */
const FOOTER_ACTIONS_CLASS = "max-md:*:flex-1"

// ─── Variant mapping ────────────────────────────────────────────────────────

/**
 * `ui/sheet.tsx` đã đặt sẵn `data-[side=left]:sm:max-w-sm` và
 * `data-[side=right]:sm:max-w-sm`. Selector có `data-*` nên thắng mọi class
 * `sm:max-w-*` trần — đó là lý do bản cũ chỉ đảo được bên phải còn bên trái
 * vẫn dính 24rem. Muốn `tailwind-merge` dọn được thì override phải dùng ĐÚNG
 * bộ modifier của base, nên mỗi variant phải viết cả hai bên.
 */
const HORIZONTAL_VARIANT_CLASSES = {
  contained: "data-[side=left]:sm:max-w-md data-[side=right]:sm:max-w-md",
  narrow: "data-[side=left]:sm:max-w-sm data-[side=right]:sm:max-w-sm",
  wide: "data-[side=left]:sm:max-w-2xl data-[side=right]:sm:max-w-2xl",
  full: "w-full data-[side=left]:w-full data-[side=right]:w-full data-[side=left]:sm:max-w-none data-[side=right]:sm:max-w-none",
} as const

/** Sheet ngang cao theo nội dung nên chặn bằng max-height thay vì max-width. */
const VERTICAL_VARIANT_CLASSES = {
  contained: "data-[side=top]:max-h-[70dvh] data-[side=bottom]:max-h-[70dvh]",
  narrow: "data-[side=top]:max-h-[50dvh] data-[side=bottom]:max-h-[50dvh]",
  wide: "data-[side=top]:max-h-[88dvh] data-[side=bottom]:max-h-[88dvh]",
  full: "data-[side=top]:h-dvh data-[side=bottom]:h-dvh data-[side=top]:max-h-dvh data-[side=bottom]:max-h-dvh",
} as const

/**
 * `contained` — mặc định, max-width content column (28rem) / cao 70dvh khi nằm ngang.
 * `narrow` — rail gọn cho filter/quick-view (24rem / 50dvh).
 * `wide` — rail rộng hơn cho form nhiều section (42rem / 88dvh).
 * `full` — sheet chiếm toàn bộ chiều rộng hoặc chiều cao (full-screen takeover).
 */
export type AppSheetVariant = keyof typeof HORIZONTAL_VARIANT_CLASSES

export interface AppSheetProps {
  open: boolean
  onOpenChange: (open: boolean) => void

  // Header
  title?: ReactNode
  description?: ReactNode

  // Body
  children?: ReactNode
  bodyClassName?: string

  // Footer — custom override hoặc dùng default Cancel + Submit
  footer?: ReactNode
  submitLabel?: string
  cancelLabel?: string
  onSubmit?: () => void
  onCancel?: () => void
  isSubmitDisabled?: boolean
  isSubmitting?: boolean
  submittingText?: string
  hideFooter?: boolean
  extraRight?: ReactNode

  // Placement toggle
  defaultPlacement?: AppSheetPlacement
  showPlacementToggle?: boolean
  /**
   * Dưới `md` sheet luôn trượt từ đáy — rail trái/phải trên màn hẹp chỉ còn là
   * một cột chữ dựng đứng. Đặt `false` khi cần giữ nguyên `defaultPlacement`
   * (ví dụ sheet đóng vai một panel điều hướng).
   */
  forceBottomOnMobile?: boolean

  /**
   * `false` khi ESC đã có việc riêng trong sheet (vd huỷ nét vẽ trên bản đồ):
   * sheet chỉ đóng bằng nút X hoặc nút của caller. `onOpenChange` không phân biệt
   * được ESC với nút X nên phải chặn từ Radix.
   */
  closeOnEscape?: boolean

  /** Kích thước sheet: `contained` (default) | `narrow` | `wide` | `full`. */
  variant?: AppSheetVariant

  className?: string
}

/**
 * AppSheet — Custom Sheet component wrap `ui/sheet.tsx`.
 * Hỗ trợ toggle placement (left/right, top/bottom), variant kích thước
 * (contained/narrow/wide/full), footer mặc định Cancel + Submit.
 *
 * Note: Component này không persist placement sang sessionStorage (khác AppResizeSheet).
 * Nếu cần persist, dùng AppResizeSheet.
 */
const AppSheet = ({
  open,
  onOpenChange,
  title,
  description,
  children,
  bodyClassName,
  footer,
  submitLabel = "Xác nhận",
  cancelLabel = "Hủy bỏ",
  onSubmit,
  onCancel,
  isSubmitDisabled = false,
  isSubmitting = false,
  submittingText = "Đang xử lý...",
  hideFooter = false,
  defaultPlacement = "right",
  showPlacementToggle = false,
  forceBottomOnMobile = true,
  closeOnEscape = true,
  variant = "contained",
  extraRight,
  className,
}: AppSheetProps) => {
  const { isBelow } = useBreakpoint()
  const [placement, setPlacement] =
    useState<AppSheetPlacement>(defaultPlacement)

  const isNarrowViewport = isBelow("md")
  const effectivePlacement =
    forceBottomOnMobile && isNarrowViewport ? "bottom" : placement
  const vertical = isVertical(effectivePlacement)

  const togglePlacement = () => setPlacement((prev) => OPPOSITE[prev])

  const handleCancel = () => {
    onCancel?.()
    onOpenChange(false)
  }

  const defaultFooter = (
    <>
      <ButtonApp variant="ghost" onClick={handleCancel} disabled={isSubmitting}>
        {cancelLabel}
      </ButtonApp>
      <ButtonApp
        onClick={onSubmit}
        disabled={isSubmitDisabled || isSubmitting}
        loading={isSubmitting}
        loadingText={submittingText}
      >
        {submitLabel}
      </ButtonApp>
    </>
  )

  const toggleTooltip: Record<AppSheetPlacement, string> = {
    right: "Chuyển sang bên trái",
    left: "Chuyển sang bên phải",
    bottom: "Chuyển lên trên",
    top: "Chuyển xuống dưới",
  }

  const toggleIcon: Record<
    AppSheetPlacement,
    | "LayoutAlignLeftIcon"
    | "LayoutAlignRightIcon"
    | "LayoutAlignTopIcon"
    | "LayoutAlignBottomIcon"
  > = {
    right: "LayoutAlignLeftIcon",
    left: "LayoutAlignRightIcon",
    bottom: "LayoutAlignTopIcon",
    top: "LayoutAlignBottomIcon",
  }

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent
        side={effectivePlacement}
        onOpenAutoFocus={(e) => e.preventDefault()}
        onEscapeKeyDown={
          closeOnEscape ? undefined : (event) => event.preventDefault()
        }
        className={cn(
          "flex flex-col gap-0 p-0",
          vertical
            ? VERTICAL_VARIANT_CLASSES[variant]
            : HORIZONTAL_VARIANT_CLASSES[variant],
          // Sheet đáy trên mobile: bo góc trên + chừa safe-area của máy có thanh gạt.
          effectivePlacement === "bottom" &&
            "rounded-t-xl pb-[env(safe-area-inset-bottom)]",
          effectivePlacement === "top" && "rounded-b-xl",
          className
        )}
      >
        {/* Tay nắm — chỉ có nghĩa với sheet trượt dọc, và chỉ trên cảm ứng. */}
        {effectivePlacement === "bottom" && isNarrowViewport && (
          <div className="flex shrink-0 justify-center pt-2" aria-hidden>
            <span className="h-1 w-9 rounded-full bg-border" />
          </div>
        )}

        {/* Header */}
        <SheetHeader className="shrink-0 border-b bg-muted/40 px-3 py-2">
          <div className="flex items-center justify-between">
            <div className="flex min-w-0 items-center gap-2">
              {/* Placement toggle — bỏ trên màn hẹp vì chỉ còn một vị trí hợp lý. */}
              {showPlacementToggle && !isNarrowViewport && (
                <div className="-ml-2 flex shrink-0 items-center gap-1">
                  <AppTooltip text={toggleTooltip[effectivePlacement]}>
                    <button
                      type="button"
                      onClick={togglePlacement}
                      aria-label="Đổi vị trí"
                      className="flex h-7 w-7 items-center justify-center rounded text-muted-foreground transition-colors hover:bg-muted/80 hover:text-foreground"
                    >
                      <AppHugeIcon
                        icon={toggleIcon[effectivePlacement]}
                        size={16}
                      />
                    </button>
                  </AppTooltip>
                  <Separator orientation="vertical" className="h-8" />
                </div>
              )}

              {/* Title & Description */}
              <div className="min-w-0 flex-1">
                {title && (
                  <SheetTitle className="truncate text-base leading-tight font-semibold">
                    {title}
                  </SheetTitle>
                )}
                {description && (
                  <SheetDescription className="mt-0.5 text-xs leading-snug">
                    {description}
                  </SheetDescription>
                )}
              </div>
            </div>

            {extraRight && <div className="mr-8">{extraRight}</div>}
          </div>
        </SheetHeader>

        {/* Body */}
        <div className={cn("min-h-0 flex-1 overflow-y-auto", bodyClassName)}>
          {children}
        </div>

        {/* Footer */}
        {!hideFooter && (
          <SheetFooter
            className={cn(
              "shrink-0 flex-row justify-end gap-2 border-t bg-muted/40 px-3 py-2",
              FOOTER_ACTIONS_CLASS
            )}
          >
            {footer ?? defaultFooter}
          </SheetFooter>
        )}
      </SheetContent>
    </Sheet>
  )
}

export interface AppSheetContentProps {
  className?: string
  children: ReactNode
}

export function AppSheetContent({ children, className }: AppSheetContentProps) {
  return (
    <div
      className={cn(
        "h-full min-h-0 flex-1 space-y-4 overflow-y-auto p-3",
        className
      )}
    >
      {children}
    </div>
  )
}

export default memo(AppSheet)
