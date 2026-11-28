import { Save } from "lucide-react"
import type { ReactNode } from "react"

import {
  ButtonCancel,
  ButtonIntent,
  ButtonSave,
} from "@/components/general/app-button"
import { m } from "@/lib/i18n"

import {
  AppSheet,
  AppSheetContent,
  type AppSheetVariant,
} from "./app-sheet/app-sheet"

export interface FormSheetProps {
  open: boolean
  onClose: () => void
  /** Đang lưu: khoá nút và không cho đóng sheet (bấm ra ngoài, Esc). */
  isSaving: boolean
  /**
   * Khoá nút Lưu vì chưa sẵn sàng lưu (thiếu dữ liệu bắt buộc, chưa có chủ
   * sở hữu…). Độc lập với `isSaving`: Huỷ vẫn dùng được.
   */
  isSaveDisabled?: boolean
  /** `id` của `<form>` bên trong — nút Lưu submit form đó từ footer. */
  formId: string
  title: ReactNode
  subTitle?: ReactNode
  description?: ReactNode
  variant?: AppSheetVariant
  bodyClassName?: string
  /** Chữ mặc định của nút Lưu: "Lưu thay đổi" khi sửa, "Thêm mới" khi tạo. */
  isEdit?: boolean
  saveLabel?: ReactNode
  /**
   * Có thì hiện nút "Lưu & Thêm tiếp" cạnh nút Lưu. Nút submit cùng `<form>`;
   * callback chạy TRƯỚC khi form submit — nơi gọi dùng nó để ghi nhớ ý định
   * (vd một ref) rồi đọc ở `onSubmit` để biết lưu xong thì làm form mới thay
   * vì đóng sheet.
   */
  onSaveAndAdd?: () => void
  saveAndAddLabel?: ReactNode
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
  isSaveDisabled = false,
  formId,
  title,
  subTitle,
  description,
  variant,
  bodyClassName,
  isEdit,
  saveLabel,
  onSaveAndAdd,
  saveAndAddLabel,
  padded = true,
  keepMounted = false,
  children,
}: FormSheetProps) {
  const body = padded ? (
    <AppSheetContent showBg={false}>{children}</AppSheetContent>
  ) : (
    children
  )

  return (
    <AppSheet
      open={open}
      title={title}
      subTitle={subTitle}
      description={description}
      variant={variant}
      bodyClassName={bodyClassName}
      onOpenChange={(next) => {
        if (!next && !isSaving) onClose()
      }}
      footerActions={
        <>
          <ButtonCancel disabled={isSaving} onClick={onClose} />
          {onSaveAndAdd && (
            <ButtonIntent
              intent="info"
              type="submit"
              form={formId}
              variant="outline"
              icon={Save}
              disabled={isSaving || isSaveDisabled}
              onClick={onSaveAndAdd}
            >
              {saveAndAddLabel ?? m["common.saveAndAddNext"]()}
            </ButtonIntent>
          )}
          <ButtonSave
            type="submit"
            form={formId}
            loading={isSaving}
            disabled={isSaving || isSaveDisabled}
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
