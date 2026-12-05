import { Fragment, useCallback, useState } from "react"

import { EmptyState } from "@/components/data-display/empty-state"
import AppHugeIcon from "@/components/general/app-huge-icon"
import { MobilePageShell } from "@/components/layout/mobile-page-shell"
import { Button } from "@/components/ui/button"
import { APP_SHOW_ERROR_DETAILS } from "@/config/env"
import { ApiRequestError, type ApiErrorKind } from "@/lib/api/handle-api"
import { useRetryFailedQueries } from "@/lib/query/use-retry-failed-queries"
import { cn } from "@/lib/utils"
import { m, messageTree } from "@/lib/i18n"

/** Thử lại không đổi được kết quả — ẩn nút thay vì hứa hão. */
const NON_RETRYABLE_KINDS: ReadonlySet<ApiErrorKind> = new Set([
  "forbidden",
  "not-found",
  "maintenance",
])

export interface QueryErrorStateProps {
  error: unknown
  /** Mặc định gọi lại mọi query đang lỗi của màn hình — xem `useRetryFailedQueries`. */
  onRetry?: () => void
  /** Chỉ ẩn được, không ép hiện được — production luôn ẩn bất kể prop này. */
  hideTechnicalDetails?: boolean
  /** Ghi đè câu chữ theo `kind` — vd boundary bắt bug render, không phải lỗi tải dữ liệu. */
  title?: string
  description?: string
  className?: string
}

/**
 * Thẻ báo lỗi khi TẢI dữ liệu thất bại.
 *
 * Câu chữ chọn theo `kind`, không bao giờ đưa `message` thô của BE cho người
 * dùng thật (có thể là exception nội bộ). Dev/staging thấy thêm khối chi tiết
 * kỹ thuật; production chỉ thấy mã tham chiếu để gửi hỗ trợ.
 *
 * Chỉ dành cho lỗi ĐỌC — câu "dữ liệu không bị ảnh hưởng" sai với lỗi ghi.
 * Cần `QueryClientProvider` phía trên, nên không dùng trong `global-error`.
 */
export function QueryErrorState({
  error,
  onRetry,
  hideTechnicalDetails = false,
  title,
  description,
  className,
}: QueryErrorStateProps) {
  const apiError = ApiRequestError.fromUnknown(error)
  const copy = messageTree("errors.kinds")[apiError.kind]
  const { retry: retryFailedQueries, isRetrying } = useRetryFailedQueries()

  const pending = !onRetry && isRetrying
  const canRetry = !NON_RETRYABLE_KINDS.has(apiError.kind)
  const showDetails = APP_SHOW_ERROR_DETAILS && !hideTechnicalDetails
  const handleRetry = () => void (onRetry ?? retryFailedQueries)()

  return (
    <div role="alert" className={className}>
      <EmptyState
        variant="error"
        title={title ?? copy.title}
        description={description ?? copy.description}
        illustrationSizeTier="grid"
        action={
          <div className="flex flex-col items-center gap-5">
            {canRetry && (
              <Button
                variant="outline"
                size="lg"
                disabled={pending}
                onClick={handleRetry}
              >
                <AppHugeIcon
                  icon="RotateClockwiseIcon"
                  className={cn(pending && "animate-spin")}
                />
                {pending ? m["errors.retrying"]() : m["errors.retry"]()}
              </Button>
            )}
            {showDetails ? (
              <ErrorTechnicalDetails error={apiError} />
            ) : apiError.traceId ? (
              <ErrorReference traceId={apiError.traceId} />
            ) : null}
          </div>
        }
      />
    </div>
  )
}

export interface ScreenQueryErrorProps extends Omit<
  QueryErrorStateProps,
  "title" | "description"
> {
  /** Tiêu đề TRANG (giữ nguyên như khi màn chạy bình thường), không phải tiêu đề thẻ lỗi. */
  title: string
  description?: string
}

/**
 * Lỗi chặn cả màn: giữ tiêu đề trang cùng sidebar/header của layout để người
 * dùng vẫn đi được sang màn khác. `MobilePageShell` từ `lg` trở lên chính là
 * `AppContentShell`, nên một nhánh dùng được cho cả mobile lẫn desktop.
 */
export function ScreenQueryError({
  title,
  description,
  className,
  ...state
}: ScreenQueryErrorProps) {
  return (
    <MobilePageShell title={title} description={description}>
      <QueryErrorState
        {...state}
        className={cn(
          "rounded-lg border border-dashed bg-card px-4",
          className
        )}
      />
    </MobilePageShell>
  )
}

function ErrorReference({ traceId }: { traceId: string }) {
  return (
    <div className="flex max-w-sm flex-col items-center gap-1.5 text-xs leading-5 text-muted-foreground">
      <p>{m["errors.referenceHint"]()}</p>
      <div className="flex items-center gap-1.5">
        <span>{m["errors.reference"]()}:</span>
        <code className="rounded-sm bg-muted px-1.5 py-0.5 font-mono text-2xs break-all text-foreground">
          {traceId}
        </code>
        <CopyButton text={traceId} />
      </div>
    </div>
  )
}

function ErrorTechnicalDetails({ error }: { error: ApiRequestError }) {
  const stack = (error.cause instanceof Error ? error.cause : error).stack
  const rows: Array<[label: string, value: string | number | undefined]> = [
    ["kind", error.kind],
    ["status", error.status],
    ["code", error.code],
    ["endpoint", error.endpoint],
    ["traceId", error.traceId],
    ["message", error.message],
  ]
  const report = JSON.stringify(
    { ...Object.fromEntries(rows), errors: error.errors, stack },
    null,
    2
  )

  return (
    <div className="w-[min(36rem,85vw)] rounded-md border border-dashed bg-muted/40 text-left">
      <div className="flex items-center justify-between gap-3 py-1.5 pr-1.5 pl-3">
        <span className="text-xs font-medium text-muted-foreground">
          {m["errors.technicalDetails"]()}
        </span>
        <CopyButton text={report} />
      </div>
      <dl className="grid grid-cols-[4.5rem_1fr] gap-x-3 gap-y-1 border-t px-3 py-2.5 font-mono text-2xs leading-5">
        {rows.map(([label, value]) =>
          value === undefined || value === "" ? null : (
            <Fragment key={label}>
              <dt className="text-muted-foreground">{label}</dt>
              <dd className="break-all text-foreground">{value}</dd>
            </Fragment>
          )
        )}
      </dl>
      {stack && (
        <pre className="max-h-44 overflow-auto border-t px-3 py-2 font-mono text-3xs leading-4 whitespace-pre-wrap text-muted-foreground">
          {stack}
        </pre>
      )}
    </div>
  )
}

function CopyButton({ text }: { text: string }) {
  const [copied, setCopied] = useState(false)

  const handleCopy = useCallback(async () => {
    try {
      await navigator.clipboard.writeText(text)
      setCopied(true)
      window.setTimeout(() => setCopied(false), 2_000)
    } catch {
      setCopied(false)
    }
  }, [text])

  const label = copied ? m["errors.copied"]() : m["errors.copy"]()

  return (
    <Button
      variant="ghost"
      size="icon-xs"
      onClick={handleCopy}
      aria-label={label}
      title={label}
    >
      {copied ? (
        <AppHugeIcon icon="Tick01Icon" />
      ) : (
        <AppHugeIcon icon="Copy01Icon" />
      )}
    </Button>
  )
}
