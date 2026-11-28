import {
  forwardRef,
  memo,
  useCallback,
  useEffect,
  useId,
  useLayoutEffect,
  useRef,
  useState,
  type ReactNode,
} from "react"
import { cn } from "@/lib/utils"
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetDescription,
  SheetFooter,
} from "./sheet-primitives"
import { ButtonApp, ButtonConfirm } from "@/components/general"
import { AppHugeIcon } from "@/components/general"
import { Separator } from "@/components/ui/separator"
import { AppTooltip } from "@/components/data-display"
import { useBreakpoint } from "@/hooks/use-breakpoint"
import {
  appSheetZIndex,
  useAppSheetStore,
  type AppSheetRegistration,
} from "./app-sheet-store"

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
  contained: "data-[side=left]:sm:max-w-4xl data-[side=right]:sm:max-w-4xl",
  narrow: "data-[side=left]:sm:max-w-sm data-[side=right]:sm:max-w-lg",
  wide: "data-[side=left]:sm:max-w-2xl data-[side=right]:sm:max-w-2xl",
  full: "w-full data-[side=left]:w-full data-[side=right]:w-full data-[side=left]:sm:max-w-none data-[side=right]:sm:max-w-none",
} as const

/** Sheet ngang cao theo nội dung nên chặn bằng max-height thay vì max-width. */
const VERTICAL_VARIANT_CLASSES = {
  contained: "data-[side=top]:max-h-[70dvh] data-[side=bottom]:max-h-[90dvh]",
  narrow: "data-[side=top]:max-h-[50dvh] data-[side=bottom]:max-h-[50dvh]",
  wide: "data-[side=top]:max-h-[88dvh] data-[side=bottom]:max-h-[88dvh]",
  full: "data-[side=top]:h-dvh data-[side=bottom]:h-dvh data-[side=top]:max-h-dvh data-[side=bottom]:max-h-dvh",
} as const

/**
 * `contained` — mặc định, max-width content column (56rem) / cao 70dvh khi nằm ngang.
 * `narrow` — rail gọn cho filter/quick-view (24rem / 50dvh).
 * `wide` — rail cho form nhiều section (42rem / 88dvh).
 * `full` — sheet phủ vùng nội dung bên phải sidebar và toàn bộ chiều cao.
 */
export type AppSheetVariant = keyof typeof HORIZONTAL_VARIANT_CLASSES

export interface AppSheetProps {
  open: boolean
  onOpenChange: (open: boolean) => void

  // Header
  title?: ReactNode
  /** Phần nhấn mạnh cạnh title; khi có, title dùng màu foreground. */
  subTitle?: ReactNode
  description?: ReactNode

  // Body
  children?: ReactNode
  bodyClassName?: string

  // Footer — custom override hoặc dùng default Cancel + Submit
  footer?: ReactNode
  /** Nội dung phụ căn trái, ví dụ số lượng đã chọn. */
  footerLeft?: ReactNode
  /** Nhóm nút căn phải. Khi dùng slot mới, footer là nội dung căn giữa. */
  footerActions?: ReactNode
  submitLabel?: string
  cancelLabel?: string
  onSubmit?: () => void
  onCancel?: () => void
  isSubmitDisabled?: boolean
  isSubmitting?: boolean
  submittingText?: string
  hideFooter?: boolean
  /**
   * Slot render sát phải title (dính liền title).
   * Hữu ích cho badge status ngắn gọn cạnh tiêu đề.
   */
  extraLeft?: ReactNode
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

  /**
   * Gọi MỘT lần sau khi sheet đã đóng xong (nội dung đã unmount).
   *
   * Dùng cho bàn giao thao tác: chọn một mục trong sheet → đóng sheet → chờ
   * đóng xong → mới chạy thao tác. Chạy sớm hơn sẽ để sheet đang trượt đè
   * lên màn đích.
   *
   * Chạy từ `onOpenChangeComplete(false)` của Base UI `Dialog` — sau animation
   * RA, hoặc ngay khi không có animation nào (animation bị tắt,
   * `prefers-reduced-motion`) — nên không treo callback.
   */
  onAfterClose?: () => void

  /**
   * Gọi khi Radix trả focus về phần tử đã kích hoạt sheet.
   *
   * Mặc định Radix trả focus về trigger. Khi sheet mở bằng nút không phải
   * trigger (vd nút "Tuỳ chọn" cố định trên màn), trả focus về nút đó là
   * đúng; nhưng khi đang bàn giao sang một biểu mẫu, cần chuyển focus sang
   * biểu mẫu — lúc đó truyền callback tự điều khiển.
   */
  onCloseAutoFocus?: (event: Event) => void

  className?: string
}

/**
 * AppSheet — Custom Sheet component wrap `ui/sheet.tsx`.
 * Hỗ trợ toggle placement (left/right, top/bottom), variant kích thước
 * (contained/narrow/wide/full), footer mặc định Cancel + Submit.
 *
 * Note: Component này không persist placement sang sessionStorage — mở lại
 * sheet luôn về `defaultPlacement`.
 */
const AppSheetComponent = ({
  open,
  onOpenChange,
  title,
  subTitle,
  description,
  children,
  bodyClassName,
  footer,
  footerLeft,
  footerActions,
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
  variant = "wide",
  extraLeft,
  extraRight,
  onAfterClose,
  onCloseAutoFocus,
  className,
}: AppSheetProps) => {
  const hasSubTitle = !!subTitle
  const { isBelow } = useBreakpoint()
  const [placement, setPlacement] =
    useState<AppSheetPlacement>(defaultPlacement)

  const registerSheet = useAppSheetStore((state) => state.register)
  const sheetId = useId()
  const registrationRef = useRef<AppSheetRegistration | null>(null)

  // ─── Vòng đời đóng ─────────────────────────────────────────────────────────
  /**
   * `onAfterClose` phải chạy MỘT lần, sau khi nội dung thực sự biến mất; cùng
   * lúc đó sheet rời stack để overlay dùng chung tắt.
   *
   *   - `closing` = `true` khi `open` chuyển từ true → false.
   *   - Base UI `Dialog` gọi `onOpenChangeComplete(false)` khi animation RA
   *     kết thúc (ngay lập tức nếu không có animation), rồi mới unmount popup
   *     ⇒ hoàn tất vòng đóng ở đó.
   *   - Popup chưa kịp mount (mở rồi đóng ngay) thì không có gì để chờ ⇒ hoàn
   *     tất ở lần commit kế tiếp.
   */
  const closingRef = useRef(false)
  const contentRef = useRef<HTMLDivElement | null>(null)
  const [contentNode, setContentNode] = useState<HTMLDivElement | null>(null)
  const setContentRef = useCallback((node: HTMLDivElement | null) => {
    contentRef.current = node
    setContentNode(node)
  }, [])

  useLayoutEffect(() => {
    const content = contentRef.current
    if (!content || !contentNode) return

    if (variant !== "full") {
      content.style.removeProperty("left")
      content.style.removeProperty("right")
      content.style.removeProperty("width")
      return
    }
    if (!open) return

    const area = document.querySelector<HTMLElement>("[data-app-sheet-content-area]")
    const updatePosition = () => {
      const left = area?.getBoundingClientRect().left ?? 0
      content.style.left = `${Math.max(0, left)}px`
      content.style.right = "0"
      content.style.width = "auto"
    }
    updatePosition()
    const observer = area ? new ResizeObserver(updatePosition) : null
    if (area) observer?.observe(area)
    window.addEventListener("resize", updatePosition)
    return () => {
      observer?.disconnect()
      window.removeEventListener("resize", updatePosition)
    }
  }, [contentNode, open, variant])
  const afterCloseRef = useRef(onAfterClose)
  /**
   * Lần đóng này có cần trả focus về sheet ngay dưới không.
   *
   * Khai ở đây (cùng nhóm ref của vòng đời đóng) vì effect phát hiện chuyển
   * sang đóng nằm TRƯỚC effect xử lý focus trong file — khai báo sau sẽ rơi vào
   * TDZ lúc effect đó chạy.
   */
  const restoreFocusRef = useRef(false)

  // Ghi ref trong effect, không ghi lúc render (`react-hooks/refs`).
  useEffect(() => {
    afterCloseRef.current = onAfterClose
  }, [onAfterClose])

  // Đánh dấu đã gọi `onAfterClose` — chống gọi lặp khi animation kết thúc và
  // fallback cùng chạy.
  const completedRef = useRef(false)

  const completeClose = useCallback(() => {
    if (completedRef.current) return
    completedRef.current = true
    closingRef.current = false
    registrationRef.current?.unregister()
    registrationRef.current = null
    afterCloseRef.current?.()
  }, [])

  /**
   * Khi sheet mở lại sau một lần đóng, chuẩn bị lại cho vòng đóng mới.
   */
  useEffect(() => {
    if (open) {
      completedRef.current = false
      closingRef.current = false
    }
  }, [open])

  /**
   * Bắt đầu vòng đóng CHỈ khi `open` chuyển từ true → false.
   *
   * So sánh với giá trị trước thay vì kiểm tra `open === false`: một sheet
   * vốn đã đóng (chưa từng mở) không được tính là "đang đóng" — nếu tính thì
   * `onAfterClose` chạy lúc sheet còn chưa mở.
   */
  const wasOpenRef = useRef(open)
  useEffect(() => {
    const wasOpen = wasOpenRef.current
    wasOpenRef.current = open
    if (wasOpen && !open && !completedRef.current) {
      closingRef.current = true
      // Đóng lần này cần trả focus về sheet ngay dưới.
      restoreFocusRef.current = true
    }
  }, [open])

  const handleOpenChangeComplete = useCallback(
    (nextOpen: boolean) => {
      if (!nextOpen && closingRef.current) completeClose()
    },
    [completeClose]
  )

  // Đóng trước khi popup kịp mount: không có animation RA nào để chờ, gỡ stack
  // ngay để overlay dùng chung không bị giữ lại.
  useEffect(() => {
    if (!open && closingRef.current && !contentRef.current) completeClose()
  }, [open, completeClose])

  /**
   * Đóng sheet này. `onOpenChange(false)` là đường đóng DUY NHẤT — overlay
   * dùng chung gọi qua đây nên mọi lý do đóng (X, overlay, Escape) đều đi
   * cùng một đường, không lệch state.
   */
  const requestClose = useCallback(() => {
    onOpenChange(false)
  }, [onOpenChange])

  /**
   * Đăng ký vào stack khi MỞ LOGIC (chuyển `open` false → true).
   *
   * Không phụ thuộc `requestClose` trong deps: `requestClose` đổi identity mỗi
   * khi `onOpenChange` đổi (các sheet truyền arrow inline), và đăng ký lại
   * sẽ đẩy sheet này lên đỉnh stack ⇒ overlay đóng nhầm sheet. Callback đóng
   * được cập nhật tại chỗ bằng `updateEntry` (effect dưới), không reorder.
   */
  useEffect(() => {
    if (!open) return
    registrationRef.current = registerSheet({
      id: sheetId,
      label: "AppSheet",
      closing: false,
      requestClose,
    })
    // `requestClose` cố ý KHÔNG nằm trong deps — xem giải thích phía trên.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, registerSheet, sheetId])

  // Khi đóng logic vẫn giữ thứ tự stack; completeClose gỡ sau animation.
  // Nếu caller unmount thẳng thì luôn dọn entry, kể cả React Strict Mode.
  useEffect(() => {
    return () => {
      registrationRef.current?.unregister()
      registrationRef.current = null
    }
  }, [])

  /**
   * `requestClose` đổi identity theo render nhưng ý nghĩa không đổi — cập
   * nhật tại chỗ, KHÔNG đổi vị trí trong stack.
   */
  const updateEntry = useAppSheetStore((state) => state.updateEntry)
  useEffect(() => {
    updateEntry(sheetId, { requestClose, closing: !open })
  }, [open, updateEntry, requestClose, sheetId])

  /**
   * Vị trí của sheet này trong stack → `z-index` theo thứ tự MỞ.
   *
   * Mọi content của Radix đều `z-50` ⇒ thứ tự vẽ theo thứ tự MOUNT portal,
   * không theo thứ tự mở. Gán z-index theo vị trí stack cho thứ tự vẽ luôn
   * khớp thứ tự mở.
   *
   * Sheet CHƯA đăng ký (khoảnh khắc giữa lúc mở và lúc
   * đăng ký) coi như đang MỞ — vị trí = số sheet đang mở, tức là trên cùng.
   * Đăng ký chạy ở effect, nên luôn có một frame sheet đã hiện mà chưa vào
   * stack; frame đó phải nằm TRÊN, không được nằm dưới.
   */
  const stackIndex = useAppSheetStore((state) => {
    const index = state.entries.findIndex((entry) => entry.id === sheetId)
    return index >= 0 ? index : state.entries.length
  })
  const contentZIndex = appSheetZIndex(stackIndex)

  /**
   * Khi sheet này đóng, focus phải về lại sheet NGAY DƯỚI — không thì
   * `document.activeElement` rơi về `body` và người dùng mất chỗ nhìp.
   *
   * Radix `Dialog` không tự làm: `onOpenAutoFocus` bị `preventDefault` (sheet
   * không có `Dialog.Trigger` để trả focus về) và `onCloseAutoFocus` chỉ trả
   * focus về trigger — mà ở đây không có trigger.
   *
   * Sheet dưới chỉ "được phép" nhận focus khi Radix đã gỡ `aria-hidden` khỏi
   * nó (lúc sheet trên unmount) — nên phải CHỜ điều kiện đó, không focus ngay.
   * Vì vậy thử lại theo frame cho tới khi hết thời hạn.
   */
  useEffect(() => {
    if (open) {
      restoreFocusRef.current = false
      return
    }
    if (!restoreFocusRef.current) return
    restoreFocusRef.current = false

    const sheetBelow = useAppSheetStore
      .getState()
      .entries.filter((entry) => entry.id !== sheetId && !entry.closing)
      .slice(-1)[0]
    if (!sheetBelow) return

    let raf = 0
    let deadline = 0
    let cancelled = false
    // Focus đang ở đâu lúc bắt đầu chờ — nếu người dùng đã chủ động focus
    // vào chỗ khác thì KHÔNG cướp lại focus.
    const focusedBeforeWait = document.activeElement

    const restore = () => {
      if (cancelled) return
      const target = document.querySelector<HTMLElement>(
        `[data-slot="sheet-content"][data-sheet-id="${sheetBelow.id}"]`
      )
      // Sheet dưới chưa sẵn sàng nhận focus (còn `aria-hidden`, hoặc đã bị gỡ
      // khỏi DOM) ⇒ thử lại ở frame sau.
      const ready =
        target &&
        target.getAttribute("aria-hidden") !== "true" &&
        target.isConnected
      if (!ready) {
        if (performance.now() < deadline) {
          raf = requestAnimationFrame(restore)
        }
        return
      }
      // Người dùng đã focus vào phần tử khác trong lúc chờ ⇒ để họ yên.
      const current = document.activeElement
      if (
        current &&
        current !== document.body &&
        current !== focusedBeforeWait &&
        !target.contains(current)
      ) {
        return
      }
      // Focus vào chính container của sheet dưới (Radix đã cho nó
      // `tabIndex={-1}`) — không cần chọn phần tử con: `FocusScope` của Radix
      // sẽ tự đưa focus vào phần tử tabbable đầu tiên khi người dùng bấm Tab.
      target.focus({ preventScroll: true })
    }

    deadline = performance.now() + 1000
    raf = requestAnimationFrame(restore)
    return () => {
      cancelled = true
      cancelAnimationFrame(raf)
    }
  }, [open, sheetId])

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
      <ButtonApp
        variant="outline"
        onClick={handleCancel}
        disabled={isSubmitting}
      >
        {cancelLabel}
      </ButtonApp>
      <ButtonConfirm
        onClick={onSubmit}
        disabled={isSubmitDisabled || isSubmitting}
        loading={isSubmitting}
        loadingText={submittingText}
      >
        {submitLabel}
      </ButtonConfirm>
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
    <Sheet
      open={open}
      onOpenChange={onOpenChange}
      onOpenChangeComplete={handleOpenChangeComplete}
    >
      <SheetContent
        ref={setContentRef}
        side={effectivePlacement}
        // Overlay do `AppSheetStackHost` vẽ chung cho mọi sheet — tắt backdrop
        // riêng của Dialog để nhiều sheet chồng nhau không dồn thành nền đậm.
        hideOverlay
        onOpenAutoFocus={(e) => e.preventDefault()}
        onCloseAutoFocus={onCloseAutoFocus}
        // z-index theo thứ tự MỞ — không phụ thuộc thứ tự mount portal.
        zIndex={contentZIndex}
        // Định danh để sheet ngay dưới tìm được node khi trả focus.
        data-sheet-id={sheetId}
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
              <div className="flex min-w-0 flex-1 items-center gap-2">
                {extraLeft && <div className="shrink-0">{extraLeft}</div>}
                <div className="min-w-0 flex-1">
                  {(title || hasSubTitle) && (
                    <SheetTitle
                      className={cn(
                        "flex min-w-0 items-center gap-1 text-lg font-bold uppercase",
                        hasSubTitle ? "text-foreground" : "text-primary"
                      )}
                    >
                      {title && (
                        <span className="min-w-0 truncate">{title}</span>
                      )}
                      {hasSubTitle && (
                        <span className="min-w-0 truncate text-primary">
                          {subTitle}
                        </span>
                      )}
                    </SheetTitle>
                  )}
                  {description && (
                    <SheetDescription className="mt-0.5 text-xs leading-snug">
                      {description}
                    </SheetDescription>
                  )}
                </div>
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
              "shrink-0 flex-row gap-2 border-t bg-muted/40 px-3 py-2",
              footerLeft != null || footerActions != null
                ? "grid grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] items-center max-md:grid-cols-1"
                : cn("justify-end", FOOTER_ACTIONS_CLASS)
            )}
          >
            {footerLeft != null || footerActions != null ? (
              <>
                <div className="min-w-0 text-sm">{footerLeft}</div>
                <div className="flex min-w-0 items-center justify-center gap-2">
                  {footer}
                </div>
                <div
                  className={cn(
                    "flex items-center justify-end gap-2 justify-self-end max-md:w-full",
                    FOOTER_ACTIONS_CLASS
                  )}
                >
                  {footerActions ?? defaultFooter}
                </div>
              </>
            ) : (
              (footer ?? defaultFooter)
            )}
          </SheetFooter>
        )}
      </SheetContent>
    </Sheet>
  )
}

export interface AppSheetContentProps {
  className?: string
  children: ReactNode
  showBg?: boolean
}

export const AppSheetContent = forwardRef<HTMLDivElement, AppSheetContentProps>(
  function AppSheetContent({ children, showBg = false, className }, ref) {
    return (
      <div
        ref={ref}
        className={cn(
          "h-full min-h-0 flex-1 space-y-4 overflow-y-auto p-3",
          showBg && "bg-primary/5",
          className
        )}
      >
        {children}
      </div>
    )
  }
)

/**
 * Tên thường để import theo kiểu named (`import { AppSheet } from ...`).
 * `export default` giữ lại cho các call site cũ dùng default import.
 */
export const AppSheet = memo(AppSheetComponent)

export default AppSheet
