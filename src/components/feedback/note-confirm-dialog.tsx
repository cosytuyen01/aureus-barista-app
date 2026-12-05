import { m } from "@/lib/i18n"
import { memo, useEffect, useId, useState } from "react"
import { ButtonConfirm, ButtonApp } from "@/components/general"
import { Textarea } from "../ui/textarea"
import AppDialog from "./app-dialog"
import { FormField } from "../data-entry"

export interface NoteConfirmDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  title: React.ReactNode
  description?: React.ReactNode
  /** Nội dung mở rộng (VD banner cảnh báo trước Textarea). */
  children?: React.ReactNode
  noteLabel?: string
  notePlaceholder?: string
  /** Note bắt buộc trước khi confirm. Default `false`. */
  noteRequired?: boolean
  /** Max ký tự. Default 500; null để không giới hạn. */
  maxLength?: number | null
  /** Error message hiển thị dưới Textarea (VD validation từ Zod). */
  noteError?: string
  /** Giá trị khởi tạo cho note (khi re-open có sẵn). */
  defaultNote?: string
  confirmLabel?: string
  cancelLabel?: string
  /** Nhận note đã nhập. */
  onConfirm: (note: string) => void | Promise<void>
  onCancel?: () => void
  isLoading?: boolean
  /** Variant nút confirm — mặc định warning cho pause action. */
  confirmColor?: React.ComponentProps<typeof ButtonApp>["color"]
  nested?: boolean
}

/**
 * NoteConfirmDialog — dialog có Textarea nhập lý do trước khi confirm.
 * Dùng cho: tạm dừng ngân hàng (có reason), xoá bank (có reason), disable merchant (optional).
 *
 * @example
 * <NoteConfirmDialog
 *   open={open}
 *   onOpenChange={setOpen}
 *   title="Tạm dừng tài khoản?"
 *   description="Tài khoản MB 03750 sẽ bị tạm dừng."
 *   noteLabel="Lý do tạm dừng"
 *   noteRequired
 *   confirmLabel="Xác nhận tạm dừng"
 *   confirmColor="warning"
 *   onConfirm={(reason) => handleConfirm(reason)}
 * >
 *   <AlertApp variant="warning" title="..." />
 * </NoteConfirmDialog>
 */
const NoteConfirmDialog = ({
  open,
  onOpenChange,
  title,
  description,
  children,
  noteLabel = m["common.reason"](),
  notePlaceholder = m["common.reasonPlaceholder"](),
  noteRequired = false,
  maxLength = 500,
  noteError,
  defaultNote = "",
  confirmLabel = m["common.confirm"](),
  cancelLabel = m["common.cancel"](),
  onConfirm,
  onCancel,
  isLoading = false,
  confirmColor = "warning",
  nested,
}: NoteConfirmDialogProps) => {
  const noteId = useId()
  const [note, setNote] = useState(defaultNote)

  // Reset khi mở lại
  useEffect(() => {
    if (open) queueMicrotask(() => setNote(defaultNote))
  }, [open, defaultNote])

  const trimmed = note.trim()
  const canSubmit = noteRequired ? trimmed.length > 0 : true

  const handleCancel = () => {
    onCancel?.()
    onOpenChange(false)
  }

  const handleConfirm = async () => {
    if (!canSubmit || isLoading) return
    await onConfirm(trimmed)
  }

  return (
    <AppDialog
      open={open}
      onOpenChange={(value) => {
        if (!isLoading) onOpenChange(value)
      }}
      dismissible={!isLoading}
      size="md"
      title={title}
      description={description}
      nested={nested}
      footer={
        <>
          <ButtonApp
            variant="ghost"
            onClick={handleCancel}
            disabled={isLoading}
          >
            {cancelLabel}
          </ButtonApp>
          <ButtonConfirm
            color={confirmColor}
            onClick={handleConfirm}
            disabled={!canSubmit || isLoading}
            loading={isLoading}
          >
            {confirmLabel}
          </ButtonConfirm>
        </>
      }
    >
      <div className="space-y-4">
        {children}

        <div className="space-y-2.5">
          <FormField inputId={noteId} required={noteRequired} label={noteLabel}>
            <Textarea
              id={noteId}
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder={notePlaceholder}
              maxLength={maxLength ?? undefined}
              rows={3}
              disabled={isLoading}
              aria-invalid={!!noteError}
            />
            <div className="flex items-center justify-between text-2xs">
              {noteError ? (
                <span className="text-destructive">{noteError}</span>
              ) : (
                <span className="text-muted-foreground">
                  {noteRequired
                    ? m["common.reasonRequiredHint"]()
                    : m["common.reasonOptionalHint"]()}
                </span>
              )}
              {maxLength != null && (
                <span className="text-muted-foreground tabular-nums">
                  {note.length}/{maxLength}
                </span>
              )}
            </div>
          </FormField>
        </div>
      </div>
    </AppDialog>
  )
}

export default memo(NoteConfirmDialog)
