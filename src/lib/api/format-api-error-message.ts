const HTTP_STATUS_MESSAGES: Record<number, string> = {
  400: "Yêu cầu không hợp lệ.",
  401: "Phiên đăng nhập đã hết hạn.",
  403: "Bạn không có quyền thực hiện thao tác này.",
  404: "Không tìm thấy tài nguyên.",
  405: "Phương thức không được hỗ trợ.",
  409: "Dữ liệu đã tồn tại hoặc bị xung đột.",
  422: "Dữ liệu gửi lên không hợp lệ.",
  429: "Quá nhiều yêu cầu. Vui lòng thử lại sau.",
  500: "Lỗi máy chủ. Vui lòng thử lại sau.",
  502: "Máy chủ tạm thời không phản hồi.",
  503: "Dịch vụ tạm thời không khả dụng.",
};

export function httpStatusMessage(status: number): string {
  return HTTP_STATUS_MESSAGES[status] ?? `Không thể xử lý yêu cầu (mã ${status}).`;
}

export const RATE_LIMIT_ERROR_CODE = "Common.Error.TooManyRequests";

export function isRateLimitError(code?: string | null, message?: string | null): boolean {
  const normalizedCode = (code ?? "").trim();
  const normalizedMessage = (message ?? "").trim();
  if (normalizedCode === RATE_LIMIT_ERROR_CODE || normalizedCode === "HTTP_429") return true;
  if (normalizedMessage === RATE_LIMIT_ERROR_CODE) return true;
  if (/TooManyRequest/i.test(normalizedMessage)) return true;
  return false;
}

export function rateLimitErrorMessage(fallback?: string): string {
  return fallback ?? HTTP_STATUS_MESSAGES[429] ?? "Quá nhiều yêu cầu. Vui lòng thử lại sau.";
}

/** Axios default when response body has no usable business message. */
export function isAxiosTransportErrorMessage(message?: string | null): boolean {
  return /^Request failed with status code \d+$/i.test((message ?? "").trim());
}

export function normalizeTransportErrorMessage(message?: string | null): string | undefined {
  const trimmed = (message ?? "").trim();
  if (!trimmed || isAxiosTransportErrorMessage(trimmed)) return undefined;
  return trimmed;
}

/** BE machine codes like `Common.Error.TooManyRequests` — not user-facing copy. */
const BE_ERROR_CODE_PATTERN = /^[A-Z][\w]*(?:\.[A-Z][\w]*)+$/;

export function isBeErrorCodeToken(value?: string | null): boolean {
  const trimmed = (value ?? "").trim();
  if (!trimmed) return false;
  if (BE_ERROR_CODE_PATTERN.test(trimmed)) return true;
  if (/^HTTP_\d+$/i.test(trimmed)) return true;
  return false;
}

/**
 * User-facing API error text: prefer BE message; otherwise map code/status to Vietnamese.
 */
export function resolveUserFacingApiMessage(
  code?: string | null,
  message?: string | null,
  fallback = "Lỗi không xác định.",
): string {
  const normalized = normalizeTransportErrorMessage(message);
  if (normalized && !isBeErrorCodeToken(normalized)) {
    return sanitizeApiErrorMessage(normalized, fallback);
  }

  if (isRateLimitError(code, message)) return rateLimitErrorMessage();

  const safeCode = (code ?? "").trim() || "UNKNOWN";
  const mapped = mapError(safeCode, undefined);
  // Unknown machine codes without a human message → keep caller context (toast title).
  if (mapped.code === "UNKNOWN") return fallback;
  if (mapped.message && !isBeErrorCodeToken(mapped.message)) return mapped.message;

  return fallback;
}

function looksLikeHtmlPayload(text: string): boolean {
  const sample = text.trimStart().slice(0, 64).toLowerCase();
  return sample.startsWith("<!doctype") || sample.startsWith("<html") || sample.startsWith("<");
}

/** User-facing message; strips HTML / raw server dumps from api-client. */
export function sanitizeApiErrorMessage(message: string | undefined | null, fallback = "Lỗi không xác định."): string {
  const trimmed = (message ?? "").trim();
  if (!trimmed) return fallback;

  const serverReturned = /^Server returned (\d+):\s*/i.exec(trimmed);
  if (serverReturned) {
    const status = Number(serverReturned[1]);
    const rest = trimmed.slice(serverReturned[0].length).trim();
    if (!rest || looksLikeHtmlPayload(rest)) return httpStatusMessage(status);
    return sanitizeApiErrorMessage(rest, httpStatusMessage(status));
  }

  if (looksLikeHtmlPayload(trimmed)) return "Phản hồi máy chủ không hợp lệ. Vui lòng thử lại.";

  if (trimmed.length > 200) return `${trimmed.slice(0, 197)}…`;

  return trimmed;
}

/** Compact toast body: business/HTTP code + sanitized message. */
export function formatErrorToastDescription(
  code: string | undefined | null,
  message: string | undefined | null,
  fallback = "Lỗi không xác định.",
): string {
  const safeCode = (code ?? "UNKNOWN").trim() || "UNKNOWN";
  const safeMessage = sanitizeApiErrorMessage(message, fallback);
  return `${safeCode}: ${safeMessage}`;
}

export type ApiErrorCode =
  | 'INVALID_CREDENTIALS'
  | 'ACCOUNT_LOCKED'
  | 'ACCOUNT_DISABLED'
  | 'ENDPOINT_DISABLED'
  | 'USER_NOT_FOUND'
  | 'INVALID_USER_ID'
  | 'CURRENT_PASSWORD_REQUIRED'
  | 'NEW_PASSWORD_REQUIRED'
  | 'CONFIRM_PASSWORD_REQUIRED'
  | 'PASSWORD_MISMATCH'
  | 'PASSWORD_TOO_SHORT'
  | 'INVALID_CURRENT_PASSWORD'
  | 'USERNAME_REQUIRED'
  | 'REFRESH_TOKEN_REQUIRED'
  | 'REFRESH_TOKEN_INVALID'
  | 'REFRESH_TOKEN_EXPIRED'
  | 'NETWORK_ERROR'
  | 'UNKNOWN';

export type ApiError = {
  code: ApiErrorCode | `HTTP_${number}` | (string & {});
  message: string;
};

export function mapError(code: string, message?: string): ApiError {
  const normalizedMessage = normalizeTransportErrorMessage(message);
  const codeMap: Record<string, { code: ApiErrorCode; defaultMessage: string }> = {
    INVALID_CREDENTIALS: { code: 'INVALID_CREDENTIALS', defaultMessage: 'Thông tin đăng nhập không hợp lệ' },
    ACCOUNT_LOCKED: { code: 'ACCOUNT_LOCKED', defaultMessage: 'Tài khoản bị khóa do đăng nhập thất bại' },
    ACCOUNT_DISABLED: { code: 'ACCOUNT_DISABLED', defaultMessage: 'Tài khoản đã bị vô hiệu hóa' },
    ENDPOINT_DISABLED: { code: 'ENDPOINT_DISABLED', defaultMessage: 'Endpoint chỉ hoạt động trong Development' },
    USER_NOT_FOUND: { code: 'USER_NOT_FOUND', defaultMessage: 'Không tìm thấy user' },
    INVALID_USER_ID: { code: 'INVALID_USER_ID', defaultMessage: 'User ID không hợp lệ' },
    CURRENT_PASSWORD_REQUIRED: { code: 'CURRENT_PASSWORD_REQUIRED', defaultMessage: 'Thiếu mật khẩu hiện tại' },
    NEW_PASSWORD_REQUIRED: { code: 'NEW_PASSWORD_REQUIRED', defaultMessage: 'Thiếu mật khẩu mới' },
    CONFIRM_PASSWORD_REQUIRED: { code: 'CONFIRM_PASSWORD_REQUIRED', defaultMessage: 'Thiếu xác nhận mật khẩu' },
    PASSWORD_MISMATCH: { code: 'PASSWORD_MISMATCH', defaultMessage: 'Mật khẩu mới không khớp' },
    PASSWORD_TOO_SHORT: { code: 'PASSWORD_TOO_SHORT', defaultMessage: 'Mật khẩu quá ngắn' },
    INVALID_CURRENT_PASSWORD: { code: 'INVALID_CURRENT_PASSWORD', defaultMessage: 'Mật khẩu hiện tại không đúng' },
    USERNAME_REQUIRED: { code: 'USERNAME_REQUIRED', defaultMessage: 'Thiếu username' },
    REFRESH_TOKEN_REQUIRED: { code: 'REFRESH_TOKEN_REQUIRED', defaultMessage: 'Refresh token là bắt buộc' },
    REFRESH_TOKEN_INVALID: { code: 'REFRESH_TOKEN_INVALID', defaultMessage: 'Refresh token không hợp lệ' },
    REFRESH_TOKEN_EXPIRED: { code: 'REFRESH_TOKEN_EXPIRED', defaultMessage: 'Refresh token đã hết hạn' },
    NETWORK_ERROR: { code: 'NETWORK_ERROR', defaultMessage: 'Không kết nối được máy chủ. Vui lòng kiểm tra mạng rồi thử lại.' },
  };

  const mapped = codeMap[code];
  if (mapped) {
    return { code: mapped.code, message: sanitizeApiErrorMessage(normalizedMessage ?? mapped.defaultMessage) };
  }
  if (isRateLimitError(code, normalizedMessage)) {
    return {
      code,
      message: sanitizeApiErrorMessage(normalizedMessage ?? rateLimitErrorMessage()),
    };
  }
  if (code.startsWith('HTTP_')) {
    const status = Number(code.slice(5));
    const fallback = Number.isFinite(status) ? httpStatusMessage(status) : 'Lỗi không xác định';
    return { code, message: sanitizeApiErrorMessage(normalizedMessage ?? fallback) };
  }
  return { code: 'UNKNOWN', message: sanitizeApiErrorMessage(normalizedMessage) };
}
