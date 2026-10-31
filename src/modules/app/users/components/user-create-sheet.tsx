"use client"

import { memo } from "react"
import { FormSheet } from "@/components/feedback/form-sheet"
import { useT } from "@/lib/i18n"

import { usePendingUser } from "../hooks/use-users-query"
import { useUsersContext } from "../stores/users-store"
import type { CreatedUser } from "../types/user"
import { UserCreateForm, USER_CREATE_FORM_ID } from "./user-create-form"

interface UserCreateSheetProps {
  onCreated?: (created: CreatedUser) => void
}

/**
 * Sheet tạo user — tự suy trạng thái mở từ store. `onOpenChange` chặn đóng
 * giữa chừng khi đang lưu.
 *
 * Nơi DUY NHẤT tạo tài khoản (`POST /auth/users`): màn Người dùng mount sheet
 * này và nhận `onCreated` để biết tài khoản vừa tạo.
 */
const UserCreateSheetBase = ({ onCreated }: UserCreateSheetProps) => {
  const { dict } = useT()
  const d = dict.users.form
  const modals = useUsersContext((s) => s.modals)
  const closeModal = useUsersContext((s) => s.closeModal)
  const { isCreating } = usePendingUser()

  const isOpen = Boolean(modals.CREATE)

  return (
    <FormSheet
      open={isOpen}
      onClose={closeModal}
      isSaving={isCreating}
      formId={USER_CREATE_FORM_ID}
      saveLabel={dict.common.save}
      title={d.title}
      description={d.description}
      variant="wide"
    >
      <UserCreateForm onCreated={onCreated} />
    </FormSheet>
  )
}

export const UserCreateSheet = memo(UserCreateSheetBase)
