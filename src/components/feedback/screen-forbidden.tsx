"use client"

import { EmptyState } from "@/components/data-display/empty-state"
import { MobilePageShell } from "@/components/layout/mobile-page-shell"
import { useT } from "@/lib/i18n"

/**
 * Trạng thái từ chối theo vai trò — `screen.forbidden` tương tự nhưng ở
 * cấp vai trò: user đăng nhập đúng nhưng role không đủ quyền xem màn hình.
 *
 * Render MỘT lần trước khi rẽ mobile/desktop; `MobilePageShell` từ `lg` trở
 * lên chính là `AppContentShell`.
 */
export function ScreenForbidden({ title }: { title: string }) {
  const { dict } = useT()
  const d = dict.common.forbidden

  return (
    <MobilePageShell title={title}>
      <EmptyState
        variant="list"
        title={d.title}
        description={d.description}
        className="rounded-lg border border-dashed bg-card px-4"
      />
    </MobilePageShell>
  )
}