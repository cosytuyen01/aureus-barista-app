import { readErrorResponseData } from "@/lib/api/app-error-body"
import { ApiRequestError } from "@/lib/api/handle-api"

/**
 * Chuẩn hoá lỗi của module nghiệp vụ về `ApiRequestError` mà **không** sửa
 * parser chung.
 *
 * BE trả thân lỗi PascalCase `{Code, Message, Description, TraceId}` còn
 * `handleApiError` chỉ đọc khoá camelCase — nên `ApiRequestError.fromUnknown`
 * rơi về `HTTP_<status>` và đánh mất mã nghiệp vụ lẫn `TraceId`. Đọc lại thân
 * lỗi gốc ở đây giữ nguyên `status`/`cause`/`endpoint` và nâng `TraceId`
 * PascalCase lên `traceId`.
 *
 * Cơ chế này giống nhau ở mọi module — chỉ **map mã lỗi → khoá i18n** là khác
 * nhau, nên map do từng feature giữ, phần cơ chế dùng chung nằm ở đây.
 *
 * `fallback` là khoá i18n theo ngữ cảnh gọi (vd `users.error.list`).
 */
export function normalizeDomainError(
  error: unknown,
  fallback: string,
  messages: Readonly<Record<string, string>>
): ApiRequestError {
  const base = ApiRequestError.fromUnknown(error)
  const body = readErrorResponseData(base)

  const code =
    typeof body?.Code === "string" && body.Code ? body.Code : base.code
  const traceId =
    typeof body?.TraceId === "string" && body.TraceId
      ? body.TraceId
      : base.traceId

  const message =
    messages[code] ??
    // Lỗi mạng (không có status) giữ thông điệp đã dịch của lớp HTTP chung —
    // "mất kết nối" đọc hơn khoá i18n theo ngữ cảnh gọi.
    (base.status == null && base.message ? base.message : fallback)

  return new ApiRequestError(code, message, base.status, base.errors, {
    traceId,
    endpoint: base.endpoint,
    cause: base.cause,
  })
}
