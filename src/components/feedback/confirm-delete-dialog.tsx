"use client"

import type { ReactNode } from "react"

import notify from "@/components/feedback/app-notify"
import { resolveErrorMessage, useT } from "@/lib/i18n"

import StatusDialog from "./status-dialog"

interface DeleteMutation<TVariables> {
  mutateAsync: (variables: TVariables) => Promise<unknown>
  isPending: boolean
}

export interface ConfirmDeleteDialogProps<TVariables> {
  open: boolean
  onClose: () => void
  /** `useMutation` của thao tác xoá. */
  mutation: DeleteMutation<TVariables>
  /** `null` khi chưa có bản ghi để xoá — nút xác nhận không làm gì. */
  variables: TVariables | null
  title: ReactNode
  description: ReactNode
  confirmLabel: string
  loadingText: string
  successTitle: string
  /** Khi lỗi không map được sang câu của từ điển. */
  failedTitle: string
  cancelLabel?: string
}

/**
 * Hộp thoại xác nhận xoá một bản ghi: chạy mutation, báo thành công/lỗi, đóng
 * khi xong. Không cho đóng giữa chừng khi đang xoá.
 */
export function ConfirmDeleteDialog<TVariables>({
  open,
  onClose,
  mutation,
  variables,
  title,
  description,
  confirmLabel,
  loadingText,
  successTitle,
  failedTitle,
  cancelLabel,
}: ConfirmDeleteDialogProps<TVariables>) {
  const { dict } = useT()

  const onConfirm = async () => {
    if (variables == null) return
    try {
      await mutation.mutateAsync(variables)
      notify.success({ title: successTitle })
      onClose()
    } catch (error) {
      notify.error({
        title:
          resolveErrorMessage(
            error instanceof Error ? error.message : null,
            dict
          ) || failedTitle,
      })
    }
  }

  return (
    <StatusDialog
      open={open}
      onOpenChange={(next) => {
        if (!next && !mutation.isPending) onClose()
      }}
      variant="error"
      title={title}
      description={description}
      confirmLabel={confirmLabel}
      cancelLabel={cancelLabel ?? dict.common.cancel}
      isLoading={mutation.isPending}
      loadingText={loadingText}
      onConfirm={onConfirm}
      onCancel={onClose}
    />
  )
}
