"use client"

import type { ReactNode } from "react"

import { ButtonCancel, ButtonSave } from "@/components/general/app-button"

import AppSheet, { AppSheetContent, type AppSheetVariant } from "./app-sheet"

export interface FormSheetProps {
  open: boolean
  onClose: () => void
  /** Đang lưu: khoá nút và không cho đóng sheet (bấm ra ngoài, Esc). */
  isSaving: boolean
  /** `id` của `<form>` bên trong — nút Lưu submit form đó từ footer. */
  formId: string
  title: ReactNode
  description?: ReactNode
  variant?: AppSheetVariant
  bodyClassName?: string
  /** Chữ mặc định của nút Lưu: "Lưu thay đổi" khi sửa, "Thêm mới" khi tạo. */
  isEdit?: boolean
  saveLabel?: ReactNode
  /** Bọc nội dung trong `AppSheetContent` (padding chuẩn). */
  padded?: boolean
  /**
   * Mặc định form chỉ mount khi mở — mỗi lần mở là form sạch. `true` khi state
   * form nằm ngoài sheet (hook ở nơi gọi) và phải giữ qua animation đóng.
   */
  keepMounted?: boolean
  children: ReactNode
}

/** Sheet chứa một form: footer Huỷ / Lưu chuẩn, không đóng khi đang lưu. */
export function FormSheet({
  open,
  onClose,
  isSaving,
  formId,
  title,
  description,
  variant,
  bodyClassName,
  isEdit,
  saveLabel,
  padded = true,
  keepMounted = false,
  children,
}: FormSheetProps) {
  const body = padded ? <AppSheetContent>{children}</AppSheetContent> : children

  return (
    <AppSheet
      open={open}
      title={title}
      description={description}
      variant={variant}
      bodyClassName={bodyClassName}
      onOpenChange={(next) => {
        if (!next && !isSaving) onClose()
      }}
      footer={
        <>
          <ButtonCancel disabled={isSaving} onClick={onClose} />
          <ButtonSave
            type="submit"
            form={formId}
            loading={isSaving}
            isEdit={isEdit}
          >
            {saveLabel}
          </ButtonSave>
        </>
      }
    >
      {(open || keepMounted) && body}
    </AppSheet>
  )
}
