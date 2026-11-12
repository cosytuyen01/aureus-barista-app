import { useMemo } from "react"

import { creatableRoles } from "@/config/roles"
import { useAuthSession } from "@/features/auth"
import { lookupMessage } from "@/lib/i18n/messages";

export interface CreatableRoleOption {
  value: string
  label: string
}

export interface UseCreatableRolesReturn {
  options: CreatableRoleOption[]
  isLoading: boolean
  error: Error | null
  refetch: () => void
  canCreate: boolean
}

/**
 * Vai trò được phép tạo theo ma trận `creatableRoles` (theo `primaryRole`).
 * `value` là mã từ ma trận — BE so khớp chính xác `code`.
 *
 * Nhãn lấy từ message `roles.labels.*` nên không cần gọi API. Ma trận chỉ là hào quân
 * cho UX (ẩn lựa chọn vô nghĩa); backend vẫn là nơi thực thi quyền.
 */
export function useCreatableRoles(): UseCreatableRolesReturn {
  const { session } = useAuthSession()
  const allowed = creatableRoles(session.primaryRole)

  const options = useMemo<CreatableRoleOption[]>(
    () =>
      allowed.map((code) => ({
        value: code,
        label: lookupMessage(`roles.labels.${code}`) ?? code,
      })),
    [allowed]
  )

  return {
    options,
    isLoading: false,
    error: null,
    refetch: () => undefined,
    canCreate: allowed.length > 0,
  }
}
