"use client"

/**
 * Badge vai trò canonical cho mọi UI hiển thị role — menu người dùng, danh
 * sách người dùng, bảng.
 *
 * Tone mapping đặt tại đây để role→display gom một chỗ. Đổi tone một role chỉ
 * sửa file này, không cần đồng bộ nhiều component.
 *
 * Caller có thể override tone qua prop `tone` khi ngữ cảnh yêu cầu khác tone
 * mặc định (vd: header compact muốn primary dark).
 */

import { ROLES } from "@/config/roles"
import BadgeStatus, {
  BadgeToneStyle,
  type BadgeStatusType,
} from "@/components/data-display/badge-status"
import { useT } from "@/lib/i18n"

const ROLE_TONE: Partial<Record<string, BadgeStatusType>> = {
  [ROLES.Admin]: "info",
}

export interface RoleBadgeProps {
  code: string
  /** Override tone mặc định theo vai trò. */
  tone?: BadgeStatusType
  className?: string
  toneStyle?: BadgeToneStyle
}

/**
 * Nhãn lấy từ `dict.roles.labels`; mã chưa có nhãn hiện nguyên mã để người
 * dùng vẫn thấy vai trò thay vì một ô trống. Nhãn chỉ để hiển thị — phân quyền
 * luôn so trên mã vai trò, không so trên nhãn.
 */
export function RoleBadge({
  code,
  tone,
  toneStyle = "outline",
  className,
}: RoleBadgeProps) {
  const { dict } = useT()
  const labels = dict.roles.labels as Record<string, string | undefined>
  const resolved: BadgeStatusType = tone ?? ROLE_TONE[code] ?? "neutral"

  return (
    <BadgeStatus variant={resolved} toneStyle={toneStyle} className={className}>
      {labels[code] ?? code}
    </BadgeStatus>
  )
}