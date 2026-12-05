import { EmptyState } from "@/components/data-display"
import { Button } from "@/components/ui/button"
import { m } from "@/lib/i18n"

interface MobileStackNotFoundProps {
  title: string
  description?: string
  /** Có thì hiện nút lùi — cùng hành vi nút "‹" của cấp. */
  back?: { label: string; onClick: () => void }
  /** Có thì hiện nút thử lại — cho trường hợp lỗi mạng, không phải xoá thật. */
  onRetry?: () => void
  retryLabel?: string
}

/** Cấp chi tiết không còn dữ liệu (đã xoá, ngoài phạm vi, id trên link sai). */
export function MobileStackNotFound({
  title,
  description,
  back,
  onRetry,
  retryLabel,
}: MobileStackNotFoundProps) {
  return (
    <EmptyState
      variant="error"
      title={title}
      description={description}
      action={
        back || onRetry ? (
          <div className="flex flex-wrap items-center justify-center gap-2">
            {onRetry && (
              <Button variant="ghost" size="sm" onClick={onRetry}>
                {retryLabel ?? m["common.errorRetry"]()}
              </Button>
            )}
            {back && (
              <Button variant="outline" size="sm" onClick={back.onClick}>
                {back.label}
              </Button>
            )}
          </div>
        ) : undefined
      }
    />
  )
}
