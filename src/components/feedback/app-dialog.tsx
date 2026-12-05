import { AppDialogContent } from "./app-dialog-content"
import { memo } from "react"
import { cn } from "@/lib"
import {
  Dialog,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"

// ─── Size mapping ───────────────────────────────────────────────────────────

const SIZE_CLASSES = {
  sm: "sm:max-w-sm",
  md: "sm:max-w-md",
  lg: "sm:max-w-lg",
  xl: "sm:max-w-xl",
  "2xl": "sm:max-w-2xl",
  "3xl": "sm:max-w-3xl",
  "4xl": "sm:max-w-4xl",
} as const

export type AppDialogSize = keyof typeof SIZE_CLASSES

// ─── Base Dialog wrapper ────────────────────────────────────────────────────

export interface AppDialogProps {
  open: boolean
  onOpenChangeComplete?: (open: boolean) => void
  onOpenChange: (open: boolean) => void
  /** Kích thước max-width. Default `md`. */
  size?: AppDialogSize
  /** Chiều cao tối đa của toàn dialog (dùng khi body dài — bật flex-col + scroll). */
  maxHeight?: string
  /** Tiêu đề (bắt buộc theo a11y). */
  title: React.ReactNode
  /** Mô tả ngắn dưới title (tuỳ chọn). */
  description?: React.ReactNode
  /** Ẩn header hoàn toàn (dùng cho critical/status dialog tự vẽ). Vẫn giữ `sr-only` title cho a11y. */
  hideHeader?: boolean
  /** Custom class cho header. */
  headerClassName?: string
  /** Nội dung body. */
  children?: React.ReactNode
  /** Custom class cho body wrapper. */
  bodyClassName?: string
  /** Footer (buttons) — nếu không truyền, không render footer. */
  footer?: React.ReactNode
  /** Custom class cho footer. */
  footerClassName?: string
  /** Class cho DialogContent. */
  contentClassName?: string
  /** Nested dialog (bên trong 1 dialog khác) → z-index cao hơn. */
  nested?: boolean
  /**
   * `false` = bắt buộc làm xong mới đóng được (dialog xác nhận trước khi đóng):
   * ẩn nút X, chặn Esc và bấm ra ngoài. Mặc định `true`.
   */
  dismissible?: boolean
}

/**
 * AppDialog — base wrapper cho tất cả dialog trong app.
 * Đóng gói pattern Header (title + description) + Body + Footer, hạn chế boilerplate.
 *
 * @example
 * <AppDialog
 *   open={open}
 *   onOpenChange={onOpenChange}
 *   size="md"
 *   title="Xác nhận thao tác"
 *   description="Hành động này không thể hoàn tác."
 *   footer={
 *     <>
 *       <ButtonApp variant="outline" onClick={handleCancel}>Hủy</ButtonApp>
 *       <ButtonApp color="destructive" onClick={handleConfirm}>Xóa</ButtonApp>
 *     </>
 *   }
 * >
 *   <p>Body content...</p>
 * </AppDialog>
 */
const AppDialog = ({
  open,
  onOpenChange,
  onOpenChangeComplete,
  size = "md",
  maxHeight,
  title,
  description,
  hideHeader = false,
  headerClassName,
  children,
  bodyClassName,
  footer,
  footerClassName,
  contentClassName,
  nested = false,
  dismissible = true,
}: AppDialogProps) => {
  return (
    <Dialog
      open={open}
      onOpenChange={onOpenChange}
      onOpenChangeComplete={onOpenChangeComplete}
    >
      <AppDialogContent
        showCloseButton={dismissible}
        overlayClassName={nested ? "z-[110]" : undefined}
        onEscapeKeyDown={dismissible ? undefined : (e) => e.preventDefault()}
        onInteractOutside={dismissible ? undefined : (e) => e.preventDefault()}
        className={cn(
          "z-[101] gap-0 overflow-hidden p-0 pb-2",
          SIZE_CLASSES[size],
          maxHeight && "flex flex-col",
          nested && "z-[111]",
          contentClassName
        )}
        style={maxHeight ? { maxHeight } : undefined}
      >
        {hideHeader ? (
          // Vẫn cần title cho a11y screen reader
          <DialogHeader className="sr-only gap-1 border-b bg-muted/40 py-3">
            <DialogTitle>{title}</DialogTitle>
            {description && (
              <DialogDescription>{description}</DialogDescription>
            )}
          </DialogHeader>
        ) : (
          <DialogHeader
            className={cn(
              "gap-1 border-b bg-muted/40 p-4 py-3",
              maxHeight && "",
              headerClassName
            )}
          >
            <DialogTitle className="text-lg font-bold">{title}</DialogTitle>
            {description && (
              <DialogDescription>{description}</DialogDescription>
            )}
          </DialogHeader>
        )}

        {children !== undefined && (
          <div
            className={cn(
              "p-4",
              maxHeight ? "flex-1 overflow-auto" : "",
              bodyClassName
            )}
          >
            {children}
          </div>
        )}

        {footer && (
          <DialogFooter
            className={cn(
              "m-0 -mb-2 flex-row border-t bg-muted/50 px-4 py-2",
              footerClassName
            )}
          >
            {footer}
          </DialogFooter>
        )}
      </AppDialogContent>
    </Dialog>
  )
}

export default memo(AppDialog)
