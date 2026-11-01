import { AxiosError, isAxiosError } from 'axios';
import {
  httpStatusMessage,
  mapError,
  normalizeTransportErrorMessage,
} from './format-api-error-message';

/** Không có response: mất mạng, timeout, proxy không phản hồi. */
export const NETWORK_ERROR_CODE = 'NETWORK_ERROR';

/** BE chủ động báo bảo trì — chỉ mã này (kèm 503) mới được coi là bảo trì. */
export const MAINTENANCE_ERROR_CODE = 'MAINTENANCE';

/**
 * Loại lỗi để UI chọn cách báo — không dựa vào `message` (văn xuôi, có thể đổi).
 * 503 thường vẫn là `server`: chỉ nói "bảo trì" khi BE xác nhận bằng mã riêng.
 */
export type ApiErrorKind =
  | 'network'
  | 'forbidden'
  | 'not-found'
  | 'rate-limited'
  | 'maintenance'
  | 'server'
  | 'client'
  | 'unknown';

interface ApiErrorMeta {
  traceId?: string;
  endpoint?: string;
  cause?: unknown;
}

export class ApiRequestError extends Error {
  readonly code: string;
  readonly status?: number;
  readonly errors: ApiErrorDetail[];
  /** Khớp log BE — hiển thị làm mã tham chiếu khi người dùng báo lỗi. */
  readonly traceId?: string;
  /** `METHOD /url` — chỉ phục vụ debug/log, không hiện cho người dùng production. */
  readonly endpoint?: string;

  constructor(
    code: string,
    message: string,
    status?: number,
    errors: ApiErrorDetail[] = [],
    meta: ApiErrorMeta = {},
  ) {
    super(message, meta.cause === undefined ? undefined : { cause: meta.cause });
    this.name = 'ApiRequestError';
    this.code = code;
    this.status = status;
    this.errors = errors;
    this.traceId = meta.traceId;
    this.endpoint = meta.endpoint;
  }

  get kind(): ApiErrorKind {
    if (this.code === NETWORK_ERROR_CODE) return 'network';
    if (this.status === undefined) return 'unknown';
    if (this.status === 503 && this.code === MAINTENANCE_ERROR_CODE) return 'maintenance';
    if (this.status === 429) return 'rate-limited';
    if (this.status >= 500) return 'server';
    if (this.status === 403) return 'forbidden';
    if (this.status === 404) return 'not-found';
    return 'client';
  }

  /** Đổi message (vd sang i18n key của module) nhưng giữ nguyên status/code/traceId. */
  withMessage(message: string): ApiRequestError {
    return new ApiRequestError(this.code, message, this.status, this.errors, {
      traceId: this.traceId,
      endpoint: this.endpoint,
      cause: this.cause,
    });
  }

  static fromUnknown(error: unknown): ApiRequestError {
    if (error instanceof ApiRequestError) return error;
    const handled = handleApiError(error);
    const first = handled.errors?.[0];
    return new ApiRequestError(
      first?.code ?? (handled.status ? `HTTP_${handled.status}` : 'UNKNOWN'),
      first?.message ?? handled.message,
      handled.status,
      handled.errors ?? [],
      { ...readAxiosMeta(error), cause: error },
    );
  }
}

function readAxiosMeta(error: unknown): Pick<ApiErrorMeta, 'traceId' | 'endpoint'> {
  if (!isAxiosError<ApiErrorResponse>(error)) return {};
  const traceId = error.response?.data?.traceId;
  const { method, url } = error.config ?? {};
  return {
    traceId: typeof traceId === 'string' && traceId ? traceId : undefined,
    endpoint: url ? `${(method ?? 'get').toUpperCase()} ${url}` : undefined,
  };
}

/**
 * Error carried back from a server function. Server functions return values
 * rather than HTTP responses, so the status travels in the payload.
 */
export interface ServerErrorPayload {
  code: string;
  message: string;
  status?: number;
  traceId?: string;
  /** Narrow on purpose: server-function results must be serialisable. */
  errors?: Array<{ code: string; message: string }>;
}

export type ServerResult<T> =
  | { ok: true; data: T }
  | { ok: false; error: ServerErrorPayload };

function isServerErrorPayload(value: unknown): value is ServerErrorPayload {
  return (
    !!value &&
    typeof value === 'object' &&
    typeof (value as ServerErrorPayload).code === 'string' &&
    typeof (value as ServerErrorPayload).message === 'string'
  );
}

/**
 * Maps whatever a server-function call produced (an error payload, a failed
 * RPC, an axios error) to `ApiRequestError`, keeping the same `kind` the axios
 * path produced for the same backend status.
 */
export function toApiRequestError(error: unknown, endpoint?: string): ApiRequestError {
  if (error instanceof ApiRequestError) return error;
  if (isServerErrorPayload(error)) {
    return new ApiRequestError(
      error.code,
      error.message || (error.status ? httpStatusMessage(error.status) : ''),
      error.status,
      error.errors ?? [],
      { traceId: error.traceId, endpoint },
    );
  }
  if (error instanceof TypeError) {
    // fetch() rejects with TypeError when the RPC itself never reached the server.
    return new ApiRequestError(NETWORK_ERROR_CODE, error.message, undefined, [], {
      endpoint,
      cause: error,
    });
  }
  return ApiRequestError.fromUnknown(error);
}

export interface ApiErrorDetail {
  code: string;
  message: string;
  detail?: string | null;
  instance?: string | null;
  target?: string | null;
  extensions?: unknown | null;
  [key: string]: unknown;
}

/**
 * Hai dạng body lỗi cùng tồn tại: BE nghiệp vụ trả phẳng
 * `{ code, message, details, traceId }`; một số endpoint cũ bọc trong `errors[]`.
 */
export interface ApiErrorResponse {
  success?: boolean;
  status?: number;
  code?: string;
  message: string;
  details?: string | null;
  traceId?: string;
  errors?: ApiErrorDetail[]
}

/**
 * Response đã được `handleApiOK` chuẩn hoá — đọc cả hai casing (caller cũ dùng
 * `{success, data}` camelCase; envelope BE mới dùng `{Success, Data, TotalItem}`
 * PascalCase). `totalItem` tự đọc từ response khi có, dùng cho bảng có phân
 * trang.
 */
export interface ApiResponse<T> {
  success: boolean;
  data: T | null;
  totalItem?: number;
  message?: string | null;
  errors?: ApiErrorDetail[]
}

export function handleApiError(
  error: unknown
): ApiErrorResponse {
  if (error instanceof ApiRequestError) {
    return {
      status: error.status,
      message: error.message,
      success: false,
      errors: [{ code: error.code, message: error.message }],
    };
  }

  const axiosError = error as AxiosError<ApiErrorResponse>;

  const status = axiosError.response?.status;
  const respData = axiosError.response?.data;

  if (!isAxiosError(error) && error instanceof Error) {
    const mapped = mapError('UNKNOWN', error.message);
    return {
      status,
      message: mapped.message,
      success: false,
      errors: [{ code: mapped.code, message: mapped.message }],
    };
  }

  const errCode =
    respData?.errors?.[0]?.code ||
    respData?.code ||
    (status ? `HTTP_${status}` : undefined) ||
    (isAxiosError(error) && !error.response ? NETWORK_ERROR_CODE : 'UNKNOWN');
  const rawMessage = normalizeTransportErrorMessage(
    respData?.message || respData?.errors?.[0]?.message,
  );

  // Dịch mã lỗi qua tiếng Việt
  const mapped = mapError(errCode, rawMessage);
  // Mã nghiệp vụ chưa có trong bảng map và BE không kèm message → vẫn nói được theo HTTP status.
  const message =
    mapped.code === 'UNKNOWN' && !rawMessage && status ? httpStatusMessage(status) : mapped.message;

  return {
    status,
    message,
    success: respData?.success ?? false,
    errors: respData?.errors || [{ code: errCode, message }]
  };
}

export function handleApiOK<T>(response: unknown): ApiResponse<T> {
  const resp = response as Record<string, unknown>;

  // Đọc cả hai casing để tương thích callers cũ (`auth`, `dashboard` trả
  // `{success, data}` camelCase) và envelope BE mới (`{Success, Data, TotalItem}`
  // PascalCase). Tự gán `totalItem` để hook dùng cho phân trang.
  return {
    success:
      (resp.success as boolean | undefined) ??
      (resp.Success as boolean | undefined) ??
      true,
    data: ((resp.data ?? resp.Data) as T | null | undefined) ?? null,
    totalItem:
      (resp.totalItem as number | undefined) ??
      (resp.TotalItem as number | undefined),
    errors: resp.errors as ApiErrorDetail[] | undefined,
    message:
      (resp.message as string | null | undefined) ??
      (resp.Message as string | null | undefined) ??
      null,
  };
}
