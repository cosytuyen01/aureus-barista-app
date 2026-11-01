import { EmptyState } from "@/components/data-display/empty-state"
import { MobilePageShell } from "@/components/layout/mobile-page-shell"
import { m } from "@/lib/i18n/messages";

/**
 * Trạng thái từ chối theo vai trò — `screen.forbidden` tương tự nhưng ở
 * cấp vai trò: user đăng nhập đúng nhưng role không đủ quyền xem màn hình.
 *
 * Render MỘT lần trước khi rẽ mobile/desktop; `MobilePageShell` từ `lg` trở
 * lên chính là `AppContentShell`.
 */
export function ScreenForbidden({ title }: { title: string }) {
  return (
    <MobilePageShell title={title}>
      <EmptyState
        variant="list"
        title={m["common.forbidden.title"]()}
        description={m["common.forbidden.description"]()}
        className="rounded-lg border border-dashed bg-card px-4"
      />
    </MobilePageShell>
  )
}