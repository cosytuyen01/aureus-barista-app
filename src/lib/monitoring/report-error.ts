import { APP_ENV } from "@/config/env"
import { ApiRequestError, type ApiErrorKind } from "@/lib/api/handle-api"

export interface ErrorReportContext {
  source: "query" | "mutation" | "boundary"
  /**
   * Phần tử đầu của queryKey/mutationKey (vd `users`) — KHÔNG truyền cả key:
   * params trong key có thể chứa từ khoá tìm kiếm hay dữ liệu người dùng.
   */
  resource?: string
  /** Mã Next gắn cho lỗi Server Component — tra được trong log server. */
  digest?: string
}

/** Lỗi do quyền, dữ liệu hay thao tác người dùng — cần biết nhưng không phải sự cố hệ thống. */
const EXPECTED_KINDS: ReadonlySet<ApiErrorKind> = new Set([
  "forbidden",
  "not-found",
  "rate-limited",
  "client",
  "maintenance",
])

/**
 * Điểm ghi nhận lỗi duy nhất phía client. Hiện chỉ ghi console; khi tích hợp
 * Sentry/OTel thì gửi đi từ đây, và dùng event ID làm mã tham chiếu cho người dùng.
 *
 * Không đính kèm `cause` ra ngoài môi trường dev: đó là lỗi axios gốc, mang theo
 * config và header của request.
 */
export function reportError(error: unknown, context: ErrorReportContext): void {
  const apiError = ApiRequestError.fromUnknown(error)
  const payload = {
    ...context,
    kind: apiError.kind,
    status: apiError.status,
    code: apiError.code,
    traceId: apiError.traceId,
    endpoint: apiError.endpoint,
    message: apiError.message,
  }
  const log = EXPECTED_KINDS.has(apiError.kind) ? console.warn : console.error

  if (APP_ENV === "development") {
    log("[app-error]", payload, error)
    return
  }
  log("[app-error]", payload)
}
