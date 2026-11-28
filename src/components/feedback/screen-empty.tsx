import type { ReactNode } from "react"
import { EmptyState } from "@/components/data-display/empty-state"
import { MobilePageShell } from "@/components/layout/mobile-page-shell"

export interface ScreenEmptyProps {
  /** Tiêu đề trang (đầu khung), giống tiêu đề khi màn có dữ liệu. */
  title: string
  /** Mô tả dưới tiêu đề trang, nếu màn có. */
  pageDescription?: string
  emptyTitle: string
  description?: ReactNode
  action?: ReactNode
}

/**
 * Màn danh sách chưa có bản ghi nào — thay cả màn. Rỗng do lọc thì KHÔNG dùng
 * component này: giữ toolbar để người dùng sửa/xoá lọc (`FilteredEmptyState`).
 *
 * Render một lần trước khi rẽ mobile/desktop; `MobilePageShell` từ `lg` trở
 * lên chính là `AppContentShell`.
 */
export function ScreenEmpty({
  title,
  pageDescription,
  emptyTitle,
  description,
  action,
}: ScreenEmptyProps) {
  return (
    <MobilePageShell title={title} description={pageDescription}>
      <EmptyState
        variant="list"
        title={emptyTitle}
        description={description}
        action={action}
        surface="dashed"
      />
    </MobilePageShell>
  )
}
