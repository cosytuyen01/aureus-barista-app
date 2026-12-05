import { m } from "@/lib/i18n"
import { memo } from "react"
import { cn } from "@/lib"
import {
  AppHugeIcon,
  ButtonApp,
  ButtonIntent,
  type IconName,
} from "@/components/general"
import { StatusIconIllustration } from "@/components/illustrations"
import AppDialog from "./app-dialog"

// ─── Variants ───────────────────────────────────────────────────────────────

export type StatusDialogVariant =
  "success" | "error" | "warning" | "info" | "critical"

interface VariantVisual {
  iconBox: string
  /**
   * `ButtonApp` của repo này dùng `intent` (không phải `color` như bên payment
   * portal) — `intent` + variant mặc định cho ra nút đặc, đúng sắc thái.
   */
  confirmIntent: React.ComponentProps<typeof ButtonIntent>["intent"]
}

const VARIANT_VISUAL: Record<StatusDialogVariant, VariantVisual> = {
  success: {
    iconBox:
      "bg-emerald-100 text-emerald-600 dark:bg-emerald-950/30 dark:text-emerald-400",
    confirmIntent: "success",
  },
  error: {
    iconBox: "bg-red-100 text-red-600 dark:bg-red-950/30 dark:text-red-400",
    confirmIntent: "destructive",
  },
  warning: {
    iconBox:
      "bg-amber-100 text-amber-600 dark:bg-amber-950/30 dark:text-amber-400",
    confirmIntent: "warning",
  },
  info: {
    iconBox: "bg-blue-100 text-blue-600 dark:bg-blue-950/30 dark:text-blue-400",
    confirmIntent: "info",
  },
  critical: {
    iconBox:
      "bg-red-100 text-red-500 ring-4 ring-red-50 dark:bg-red-950/40 dark:text-red-400 dark:ring-red-950/60",
    confirmIntent: "destructive",
  },
}

// ─── Props ──────────────────────────────────────────────────────────────────

export interface StatusDialogProps {
  open: boolean
  onOpenChangeComplete?: (open: boolean) => void
  onOpenChange: (open: boolean) => void
  variant: StatusDialogVariant
  title: React.ReactNode
  description?: React.ReactNode
  /** Nội dung mở rộng (list, alert, form field). */
  children?: React.ReactNode
  confirmLabel?: string
  cancelLabel?: string
  onConfirm?: () => void | Promise<void>
  /**
   * Id của `<form>` đặt trong `children`: nút xác nhận thành nút submit của
   * form đó (thay cho `onConfirm`) để form tự validate và gọi mutation.
   */
  confirmFormId?: string
  onCancel?: () => void
  /** Ẩn nút Cancel khi chỉ cần "OK". */
  hideCancel?: boolean
  isLoading?: boolean
  loadingText?: string
  /** Icon override (mặc định theo variant). */
  icon?: IconName
  /** Dialog lồng nhau: backdrop và nội dung cùng nâng lên trên dialog gốc. */
  nested?: boolean
}

/**
 * StatusDialog — dialog xác nhận có icon status ở đầu.
 * Dùng cho các case: confirm delete, confirm action, notify success/error.
 *
 * @example Warning confirm:
 * <StatusDialog
 *   open={open}
 *   onOpenChange={setOpen}
 *   variant="warning"
 *   title="Xoá bản ghi?"
 *   description="Thao tác này không hoàn tác được."
 *   confirmLabel="Xoá"
 *   onConfirm={handleConfirm}
 * />
 */
const StatusDialog = ({
  open,
  onOpenChange,
  onOpenChangeComplete,
  variant,
  title,
  description,
  children,
  confirmLabel = m["common.confirm"](),
  cancelLabel = m["common.cancel"](),
  onConfirm,
  confirmFormId,
  onCancel,
  hideCancel = false,
  isLoading = false,
  loadingText,
  icon,
  nested,
}: StatusDialogProps) => {
  const visual = VARIANT_VISUAL[variant]

  return (
    <AppDialog
      open={open}
      onOpenChange={onOpenChange}
      onOpenChangeComplete={onOpenChangeComplete}
      size="md"
      hideHeader
      title={title}
      description={description}
      nested={nested}
      dismissible={!isLoading}
      bodyClassName="p-0"
      footer={
        <>
          {!hideCancel && (
            <ButtonApp
              className="flex-1"
              variant="ghost"
              onClick={onCancel ?? (() => onOpenChange(false))}
              disabled={isLoading}
            >
              {cancelLabel}
            </ButtonApp>
          )}
          {(onConfirm || confirmFormId) && (
            <ButtonIntent
              className="flex-1"
              intent={visual.confirmIntent}
              {...(confirmFormId
                ? { type: "submit" as const, form: confirmFormId }
                : { onClick: onConfirm })}
              loading={isLoading}
              loadingText={loadingText}
            >
              {confirmLabel}
            </ButtonIntent>
          )}
        </>
      }
    >
      <div className="px-6 pt-6 pb-4 text-center">
        <div
          className={cn(
            "mx-auto mb-4 flex size-15 items-center justify-center rounded-full",
            visual.iconBox
          )}
        >
          {icon ? (
            <AppHugeIcon icon={icon} size={28} />
          ) : (
            <StatusIconIllustration
              variant={variant}
              size={40}
              label={typeof title === "string" ? title : undefined}
            />
          )}
        </div>

        <h3 className="mb-2 text-lg font-bold text-foreground">{title}</h3>

        {description && (
          <p className="mb-4 text-sm text-muted-foreground">{description}</p>
        )}

        {children && <div className="mt-2 text-left">{children}</div>}
      </div>
    </AppDialog>
  )
}

export default memo(StatusDialog)
