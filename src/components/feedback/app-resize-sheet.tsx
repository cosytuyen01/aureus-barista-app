import {
  useCallback,
  useMemo,
  useRef,
  useState,
  useEffect,
  useSyncExternalStore,
  type CSSProperties,
  type PointerEvent as ReactPointerEvent,
  type ReactNode,
} from "react"
import { createPortal } from "react-dom"
import { cn } from "@/lib/utils"
import AppHugeIcon from "@/components/general/app-huge-icon"
import { Button } from "@/components/ui/button"
import { Separator } from "../ui/separator"
import { AppTooltip } from "../data-display"

// ─── Layout Constants ─────────────────────────────────────────────────────
const BOTTOM_MIN_HEIGHT = 160
const BOTTOM_MAX_RATIO = 0.75
const BOTTOM_DEFAULT_HEIGHT = 380

/**
 * `SIDEBAR_WIDTH` mặc định 16rem — provider `SidebarProvider` set biến này lên
 * wrapper ngay khi mount, sheet đọc qua `var(--sidebar-width)` để không phụ
 * thuộc vào việc provider có wrap sheet hay không (test/screenshot render trần).
 * Khi sidebar collapse về icon-mode, sheet vẫn dùng 16rem — workspace lúc đó
 * mặc định "thu nhỏ" để đổi lấy diện tích, không phải lỗi hiển thị.
 */
const WORKSPACE_SIDEBAR_VAR = "var(--sidebar-width, 16rem)"

const RIGHT_MIN_WIDTH = 720
const RIGHT_MAX_RATIO = 0.65

const FOOTER_HEIGHT = 48 // h-12 tương đương 48px

// ─── Variant ───────────────────────────────────────────────────────────────

/**
 * Variant `contained` mặc định: width/height do user resize nhưng bị CHẶN cứng
 * bằng chiều ngang/dọc workspace (trừ sidebar) — tránh sheet đè lên sidebar
 * đang mở. Khớp semantic "full trừ SIDEBAR_WIDTH" mà sheet admin
 * áp dụng cho `variant="full"`, nhưng vẫn cho phép resize trong khoảng đó.
 *
 * `narrow` / `wide` — rail cố định theo convention admin-sheet (36rem / 48rem).
 * `full` — chiếm trọn chiều ngang/dọc viewport trừ sidebar, không resize.
 *
 * Bottom placement dùng bộ height tương ứng (50dvh / 88dvh / 100dvh).
 */
export type AppResizeSheetVariant = "contained" | "narrow" | "wide" | "full"

interface VariantBounds {
  /** Width ngầm định cho placement `right`. */
  right: number
  /** Width tối thiểu khi user kéo resize (>= right khi narrow/wide). */
  minRight: number
  /** Height ngầm định cho placement `bottom` (dvh). */
  bottom: number
}

const VARIANT_BOUNDS: Record<AppResizeSheetVariant, VariantBounds> = {
  contained: { right: 520, minRight: 520, bottom: 70 },
  narrow: { right: 576, minRight: 576, bottom: 50 },
  wide: { right: 768, minRight: 768, bottom: 88 },
  full: { right: 0, minRight: 0, bottom: 100 },
}

const REM_PX = 16

function remToPx(rem: string): number {
  const value = parseFloat(rem)
  return Number.isFinite(value) ? value * REM_PX : 0
}

function parseDvhPercent(v: string): number {
  const value = parseFloat(v)
  return Number.isFinite(value) ? value : 0
}

/** Cờ "đã ở trình duyệt" không đổi sau lần đầu nên không cần theo dõi gì. */
const subscribeNothing = () => () => {}

/**
 * Dưới `md` mỗi nút trong footer chiếm phần bằng nhau (`flex-1`) — trên màn hẹp
 * hàng nút dồn phải khiến vùng chạm nhỏ và lệch về một bên, trong khi ngón cái
 * với tới giữa/đáy dễ hơn. `*:` chỉ nhắm con TRỰC TIẾP nên footer nào tự dựng
 * layout riêng (bọc trong một div) vẫn giữ nguyên cách sắp xếp của nó.
 */
const FOOTER_ACTIONS_CLASS = "max-md:*:flex-1"

// ─── Storage Persist Helpers ──────────────────────────────────────────────
type StoredState = {
  placement: "bottom" | "right"
  heightPx: number
  widthPx: number
}

function readStorage(key: string | undefined): Partial<StoredState> {
  if (!key || typeof window === "undefined") return {}
  try {
    const raw = sessionStorage.getItem(key)
    return raw ? (JSON.parse(raw) as Partial<StoredState>) : {}
  } catch {
    return {}
  }
}

function writeStorage(key: string | undefined, state: StoredState) {
  if (!key || typeof window === "undefined") return
  try {
    sessionStorage.setItem(key, JSON.stringify(state))
  } catch {}
}

function clampHeight(h: number): number {
  const max =
    typeof window !== "undefined"
      ? Math.round(window.innerHeight * BOTTOM_MAX_RATIO)
      : 560
  return Math.max(BOTTOM_MIN_HEIGHT, Math.min(max, Math.round(h)))
}

function clampWidth(w: number): number {
  const max =
    typeof window !== "undefined"
      ? Math.round(window.innerWidth * RIGHT_MAX_RATIO)
      : 640
  return Math.max(RIGHT_MIN_WIDTH, Math.min(max, Math.round(w)))
}

function workspaceMaxWidthPx(): number {
  if (typeof window === "undefined") return Number.POSITIVE_INFINITY
  const sidebarPx = remToPx(WORKSPACE_SIDEBAR_VAR)
  return Math.max(0, window.innerWidth - sidebarPx)
}

// ─── Resize Handle Component ─────────────────────────────────────────────
interface ResizeHandleProps {
  placement: "bottom" | "right"
  currentSize: number
  onSizeChange: (size: number) => void
  onResizeEnd: () => void
}

function ResizeHandle({
  placement,
  currentSize,
  onSizeChange,
  onResizeEnd,
}: ResizeHandleProps) {
  const dragRef = useRef<{ startPos: number; startSize: number } | null>(null)
  const isBottom = placement === "bottom"

  const finish = useCallback(
    (event: ReactPointerEvent<HTMLDivElement>) => {
      if (!dragRef.current) return
      dragRef.current = null
      document.body.classList.remove("is-dragging-sheet")
      if (event.currentTarget.hasPointerCapture(event.pointerId)) {
        event.currentTarget.releasePointerCapture(event.pointerId)
      }
      onResizeEnd()
    },
    [onResizeEnd]
  )

  return (
    <div
      role="separator"
      aria-orientation={isBottom ? "horizontal" : "vertical"}
      aria-label={
        isBottom ? "Kéo để thay đổi chiều cao" : "Kéo để thay đổi chiều rộng"
      }
      className={cn(
        "group/resize-handle flex shrink-0 touch-none items-center justify-center select-none",
        "z-10 bg-primary/5 transition-colors duration-150 hover:bg-primary/12",
        isBottom
          ? "absolute top-0 right-0 left-0 h-2.5 w-full cursor-ns-resize border-b border-primary/15"
          : "absolute top-0 bottom-0 left-0 h-full w-2.5 cursor-ew-resize border-r border-primary/15"
      )}
      onPointerDown={(e) => {
        e.preventDefault()
        dragRef.current = {
          startPos: isBottom ? e.clientY : e.clientX,
          startSize: currentSize,
        }
        document.body.classList.add("is-dragging-sheet")
        e.currentTarget.setPointerCapture(e.pointerId)
      }}
      onPointerMove={(e) => {
        if (!dragRef.current) return
        const delta = isBottom
          ? dragRef.current.startPos - e.clientY
          : dragRef.current.startPos - e.clientX
        const next = dragRef.current.startSize + delta
        onSizeChange(isBottom ? clampHeight(next) : clampWidth(next))
      }}
      onPointerUp={finish}
      onPointerCancel={finish}
      onLostPointerCapture={() => {
        dragRef.current = null
        document.body.classList.remove("is-dragging-sheet")
      }}
    >
      <span
        className={cn(
          "rounded-full bg-primary/30 transition-all duration-150",
          "group-hover/resize-handle:scale-105 group-hover/resize-handle:bg-primary/60",
          isBottom ? "h-1 w-10" : "h-10 w-1"
        )}
      />
    </div>
  )
}

// ─── Main AppResizeSheet Component ──────────────────────────────────────────────
export interface AppResizeSheetProps {
  open: boolean
  onClose: () => void
  title?: ReactNode
  /**
   * Slot render sát phải title (dính liền title).
   * Hữu ích cho badge status ngắn gọn cạnh tiêu đề.
   */
  extraLeft?: ReactNode
  extra?: ReactNode
  children?: ReactNode
  /**
   * Hàng nút đáy sheet — cùng khuôn với `AppSheet` (viền trên, nền `muted/40`,
   * căn phải). Bỏ trống thì không render, chiều cao body giữ nguyên như cũ.
   */
  footer?: ReactNode
  footerClassName?: string
  defaultPlacement?: "bottom" | "right"
  storageKey?: string
  className?: string
  showTogglePlacement?: boolean
  /** Hiển thị lớp nền mờ đè lên nội dung chính phía sau sheet (giống `AppSheet`). Mặc định `true`. Click vào nền mờ sẽ đóng sheet. */
  showOverlay?: boolean
  /**
   * Kích thước sheet, khớp convention `AppSheet`:
   * - `contained` (default) — width/height do user resize, nhưng chặn cứng theo
   *   workspace (viewport trừ sidebar), không cho phép đè lên sidebar.
   * - `narrow` — rail 36rem.
   * - `wide` — rail 48rem.
   * - `full` — chiếm trọn workspace (không resize).
   */
  variant?: AppResizeSheetVariant
}

export function AppResizeSheet({
  open,
  onClose,
  title,
  extraLeft,
  extra,
  children,
  footer,
  footerClassName,
  defaultPlacement = "right",
  storageKey,
  className,
  showTogglePlacement = false,
  showOverlay = true,
  variant = "wide",
}: AppResizeSheetProps) {
  const stored = readStorage(storageKey)

  /**
   * Bounds variant — `useMemo` vì `workspaceMaxWidthPx` phụ thuộc `window.innerWidth`
   * (chỉ chạy ở client). Khi viewport đổi, sheet không tự re-clamp (chỉ re-clamp
   * khi user kéo). Đây là chủ ý: workspace hẹp lại không nên "snap" sheet đang
   * mở, tránh mất vị trí resize của user giữa chừng.
   */
  const variantBounds = useMemo(() => VARIANT_BOUNDS[variant], [variant])

  const [placement, setPlacement] = useState<"bottom" | "right">(
    stored.placement ?? defaultPlacement
  )
  const [heightPx, setHeightPx] = useState(() => {
    if (variant === "full")
      return Math.round((window.innerHeight * variantBounds.bottom) / 100)
    return clampHeight(stored.heightPx ?? BOTTOM_DEFAULT_HEIGHT)
  })
  const [widthPx, setWidthPx] = useState(() => {
    if (variant === "narrow" || variant === "wide") return variantBounds.right
    return clampWidth(stored.widthPx ?? variantBounds.right)
  })

  // `createPortal` cần `document`; server không có. Dùng `useSyncExternalStore`
  // thay vì set state trong effect — cùng cách `dashboard-header` khai giá trị
  // riêng cho phía máy chủ, và không vi phạm `react-hooks/set-state-in-effect`.
  const mounted = useSyncExternalStore(
    subscribeNothing,
    () => true,
    () => false
  )

  const placementRef = useRef(placement)
  const heightRef = useRef(heightPx)
  const widthRef = useRef(widthPx)

  const persistState = useCallback(() => {
    writeStorage(storageKey, {
      placement: placementRef.current,
      heightPx: heightRef.current,
      widthPx: widthRef.current,
    })
  }, [storageKey])

  const handleHeightChange = useCallback(
    (h: number) => {
      const maxDvh = parseDvhPercent(`${variantBounds.bottom}vh`) || 100
      const maxPx =
        typeof window !== "undefined"
          ? Math.round((window.innerHeight * maxDvh) / 100)
          : Number.POSITIVE_INFINITY
      const next = Math.max(BOTTOM_MIN_HEIGHT, Math.min(maxPx, Math.round(h)))
      heightRef.current = next
      setHeightPx(next)
      if (open) {
        const adjustedPadding = Math.max(0, next - FOOTER_HEIGHT)
        document.body.style.setProperty(
          "--app-sheet-padding-bottom",
          `min(${adjustedPadding}px, 100dvh)`
        )
      }
    },
    [open, variantBounds.bottom]
  )

  const handleWidthChange = useCallback(
    (w: number) => {
      // `variant === "full"` không cho resize — giữ nguyên width hiện tại.
      if (variant === "full") return
      const max = workspaceMaxWidthPx()
      const min = Math.min(variantBounds.minRight, max)
      const next = Math.max(min, Math.min(max, Math.round(w)))
      widthRef.current = next
      setWidthPx(next)
    },
    [variant, variantBounds.minRight]
  )

  const togglePlacement = useCallback(() => {
    setPlacement((prev) => {
      const next = prev === "bottom" ? "right" : "bottom"
      placementRef.current = next
      writeStorage(storageKey, {
        placement: next,
        heightPx: heightRef.current,
        widthPx: widthRef.current,
      })
      return next
    })
  }, [storageKey])

  const isBottom = placement === "bottom"
  const isFull = variant === "full"

  /**
   * `style` của sheet: width/height + maxWidth/maxHeight phụ thuộc variant +
   * viewport. Tính trong `useMemo` để re-alloc có chủ đích, không phải mỗi
   * render. Style inline đè Tailwind vì Radix wrapper không expose `data-side`
   * tại đây — giữ inline cho an toàn và rõ ý định.
   */
  const sheetStyle = useMemo<CSSProperties>(() => {
    if (isBottom) {
      const maxDvh = parseDvhPercent(`${variantBounds.bottom}vh`)
      const heightValue = isFull
        ? "100dvh"
        : `${Math.round((heightPx / window.innerHeight) * 100)}dvh`
      return {
        width: "100%",
        maxWidth: "100%",
        height: heightValue,
        maxHeight: `${maxDvh}dvh`,
      }
    }
    if (isFull) {
      return {
        width: `calc(100vw - ${WORKSPACE_SIDEBAR_VAR})`,
        maxWidth: "100vw",
        height: "100dvh",
        maxHeight: "100dvh",
      }
    }
    const maxWidth = workspaceMaxWidthPx()
    return {
      width: `${widthPx}px`,
      maxWidth: `${maxWidth}px`,
      height: "100dvh",
      maxHeight: "100dvh",
    }
  }, [isBottom, isFull, variantBounds.bottom, widthPx, heightPx])

  useEffect(() => {
    if (typeof window === "undefined") return

    // FIX BUG: Ứng dụng CSS min() nguyên bản vào biến CSS Body
    // Đảm bảo Body Push không vượt quá 100dvh (chiều cao thật) hoặc 100vw (chiều ngang thật)
    if (open && isBottom) {
      // KHẤU TRỪ FOOTER KHI KHỞI TẠO: Giảm trừ khoảng cách h-12 bảo vệ layout
      const adjustedPadding = Math.max(0, heightPx - FOOTER_HEIGHT)
      document.body.style.setProperty(
        "--app-sheet-padding-bottom",
        `min(${adjustedPadding}px, 100dvh)`
      )
      // document.body.style.setProperty("--app-sheet-padding-right", `0px`);
    } else if (open && !isBottom) {
      // document.body.style.setProperty("--app-sheet-padding-right", `min(${widthPx}px, 100vw)`);
      document.body.style.setProperty("--app-sheet-padding-bottom", `0px`)
    } else {
      document.body.style.setProperty("--app-sheet-padding-bottom", `0px`)
      // document.body.style.setProperty("--app-sheet-padding-right", `0px`);
    }

    return () => {
      document.body.style.setProperty("--app-sheet-padding-bottom", `0px`)
      // document.body.style.setProperty("--app-sheet-padding-right", `0px`);
    }
  }, [open, isBottom, heightPx, widthPx])

  if (!open || !mounted) return null

  /**
   * Portal thẳng ra `body`.
   *
   * Trước đây sheet render tại chỗ gọi, nên thừa hưởng mọi thứ của container:
   * `space-y-*` của page shell gắn `margin-bottom` lên chính lớp `fixed` này
   * (Tailwind v4 hiện thực `space-y` bằng margin-bottom trên `:not(:last-child)`),
   * đẩy sheet lên khỏi đáy màn hình và hở ra một dải thấy được bottom nav.
   * Cùng lý do đó, sheet còn dễ bị nhốt bởi stacking context hoặc `overflow`
   * của cha. Radix (`AppSheet`, `AppDialog`) portal sẵn; ở đây làm cho khớp.
   */
  return createPortal(
    <>
      {/*
       * GIẢI PHÁP DI ĐỘNG (PORTABLE): Tự động tiêm Global CSS vào tài liệu khi Sheet mở.
       * Khi Sheet đóng (Component unmount), khối Style này tự động biến mất, trả lại trạng thái nguyên bản cho Body.
       */}
      <style
        dangerouslySetInnerHTML={{
          __html: `
                    body .main-wrapper {
                        padding-bottom: var(--app-sheet-padding-bottom, 0px);
                        padding-right: var(--app-sheet-padding-right, 0px);
                        transition: padding-bottom 0.3s cubic-bezier(0.23, 1, 0.32, 1), 
                                    padding-right 0.3s cubic-bezier(0.23, 1, 0.32, 1);
                    }
                    body.is-dragging-sheet .main-wrapper {
                        transition: none !important;
                    }
                `,
        }}
      />

      {showOverlay && (
        <div
          aria-hidden="true"
          onClick={onClose}
          className="fixed inset-0 z-[48] animate-in bg-black/10 duration-100 fade-in-0 supports-backdrop-filter:backdrop-blur-xs"
        />
      )}

      <div
        className={cn(
          "fixed z-[49] flex overflow-hidden bg-card transition-all duration-300 ease-[cubic-bezier(0.23,1,0.32,1)]",
          isBottom && [
            "inset-x-0 bottom-0 flex-col rounded-t-xl",
            "border-t border-border shadow-[0_-8px_24px_rgba(0,0,0,0.08)]",
            "animate-in slide-in-from-bottom-full",
          ],
          !isBottom && [
            "inset-y-0 right-0 flex-row-reverse rounded-l-xl",
            "border-l border-border shadow-[-8px_0_24px_rgba(0,0,0,0.08)]",
            "animate-in slide-in-from-right-full",
          ],
          className
        )}
        style={sheetStyle}
      >
        {!isFull && (
          <ResizeHandle
            placement={placement}
            currentSize={isBottom ? heightPx : widthPx}
            onSizeChange={isBottom ? handleHeightChange : handleWidthChange}
            onResizeEnd={persistState}
          />
        )}

        <div
          className={cn(
            "flex h-full min-h-0 min-w-0 flex-1 flex-col overflow-hidden",
            isBottom ? "pt-2.5" : "pl-2.5"
          )}
        >
          <div
            className={cn(
              "flex shrink-0 items-center gap-2 border-b border-border/80 bg-muted/40 p-2"
            )}
          >
            <div className="flex flex-1 items-center gap-1">
              {showTogglePlacement && (
                <div className="flex items-center gap-1">
                  <AppTooltip
                    text={
                      isBottom
                        ? "Chế độ màn hình góc phải"
                        : "Chế độ màn hình dưới"
                    }
                  >
                    <Button
                      size="icon-sm"
                      variant="ghost"
                      onClick={togglePlacement}
                    >
                      <AppHugeIcon
                        icon={
                          isBottom
                            ? "LayoutAlignRightIcon"
                            : "LayoutAlignBottomIcon"
                        }
                        size={16}
                      />
                    </Button>
                  </AppTooltip>
                  <Separator orientation="vertical" />
                </div>
              )}

              {title && (
                <div className="min-w-0 truncate px-1 text-base font-semibold text-foreground">
                  {title}
                </div>
              )}

              {extraLeft}
            </div>

            {extra && (
              <div className="flex shrink-0 items-center gap-2">{extra}</div>
            )}
            <button
              type="button"
              onClick={onClose}
              aria-label="Đóng"
              className="flex h-7 w-7 shrink-0 items-center justify-center rounded text-muted-foreground transition-colors duration-200 hover:bg-muted/80 hover:text-foreground"
            >
              <AppHugeIcon icon="Cancel01Icon" size={16} />
            </button>
          </div>
          <div className="flex min-h-0 flex-1 flex-col overflow-hidden">
            {children}
          </div>

          {footer && (
            <div
              className={cn(
                "flex shrink-0 flex-row items-center justify-end gap-2 border-t bg-muted/40 px-3 py-2",
                "pb-[max(0.5rem,env(safe-area-inset-bottom))]",
                FOOTER_ACTIONS_CLASS,
                footerClassName
              )}
            >
              {footer}
            </div>
          )}
        </div>
      </div>
    </>,
    document.body
  )
}

export interface AppResizeSheetContentProps {
  className?: string
  children: ReactNode
  showBg?: boolean
}

export function AppResizeSheetContent({
  children,
  showBg = true,
  className,
}: AppResizeSheetContentProps) {
  return (
    <div
      className={cn(
        "h-full min-h-0 flex-1 overflow-y-auto bg-muted/10 p-3",
        showBg && "bg-primary/5",
        className
      )}
    >
      {children}
    </div>
  )
}
