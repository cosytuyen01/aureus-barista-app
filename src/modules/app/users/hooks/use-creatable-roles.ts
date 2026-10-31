"use client"

import { useMemo } from "react"

import { creatableRoles } from "@/config/roles"
import { useAuthSession } from "@/modules/auth"
import { useT } from "@/lib/i18n"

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
 * Nhãn lấy từ `dict.roles.labels` nên không cần gọi API. Ma trận chỉ là hào quân
 * cho UX (ẩn lựa chọn vô nghĩa); backend vẫn là nơi thực thi quyền.
 */
export function useCreatableRoles(): UseCreatableRolesReturn {
  const { session } = useAuthSession()
  const { dict } = useT()
  const allowed = creatableRoles(session.primaryRole)
  const labels = dict.roles.labels as Record<string, string | undefined>

  const options = useMemo<CreatableRoleOption[]>(
    () =>
      allowed.map((code) => ({
        value: code,
        label: labels[code] ?? code,
      })),
    [allowed, labels]
  )

  return {
    options,
    isLoading: false,
    error: null,
    refetch: () => undefined,
    canCreate: allowed.length > 0,
  }
}
