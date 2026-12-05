import { AxiosError, AxiosHeaders } from "axios"
import { describe, expect, it } from "vitest"

import { ApiRequestError } from "./handle-api"
import { normalizeDomainError } from "./normalize-domain-error"

const MESSAGES = {
  VALIDATION_ERROR: "module.errors.validation",
  FORBIDDEN: "module.errors.forbidden",
} as const

function axiosErrorWith(status: number, data: unknown): AxiosError {
  const headers = new AxiosHeaders()
  const error = new AxiosError(
    "Request failed",
    "ERR_BAD_RESPONSE",
    { headers },
    undefined,
    {
      status,
      statusText: "",
      headers: {},
      config: { headers },
      data,
    }
  )
  // `AxiosError` chỉ giữ `config` dạng AxiosRequestConfig; gán sau khi tạo để
  // giữ `url`/`method` mà `readAxiosMeta` đọc để dựng `endpoint`.
  error.config = { headers, url: "/farms", method: "post" } as never
  return error
}

describe("normalizeDomainError", () => {
  it("maps a PascalCase business code to its message key", () => {
    const error = normalizeDomainError(
      axiosErrorWith(400, {
        Code: "VALIDATION_ERROR",
        Message: "raw backend text",
        TraceId: "trace-1",
      }),
      "module.errors.list",
      MESSAGES
    )

    expect(error.code).toBe("VALIDATION_ERROR")
    expect(error.message).toBe("module.errors.validation")
    expect(error.status).toBe(400)
    expect(error.traceId).toBe("trace-1")
  })

  it("keeps the original code when the business code is not mapped", () => {
    const error = normalizeDomainError(
      axiosErrorWith(409, { Code: "PLANTING_AREA_CODE_CODE_EXISTS" }),
      "module.errors.list",
      MESSAGES
    )

    expect(error.code).toBe("PLANTING_AREA_CODE_CODE_EXISTS")
    expect(error.message).toBe("module.errors.list")
  })

  it("falls back to the caller key when the body has no Code field", () => {
    const error = normalizeDomainError(
      axiosErrorWith(500, { Message: "server exploded" }),
      "module.errors.list",
      MESSAGES
    )

    expect(error.code).toBe("HTTP_500")
    expect(error.message).toBe("module.errors.list")
    expect(error.status).toBe(500)
  })

  it("ignores an empty Code and keeps the parser code", () => {
    const error = normalizeDomainError(
      axiosErrorWith(400, { Code: "", TraceId: "trace-2" }),
      "module.errors.list",
      MESSAGES
    )

    expect(error.code).toBe("HTTP_400")
    expect(error.message).toBe("module.errors.list")
    expect(error.traceId).toBe("trace-2")
  })

  it("ignores a non-string TraceId", () => {
    const error = normalizeDomainError(
      axiosErrorWith(400, { Code: "VALIDATION_ERROR", TraceId: 42 }),
      "module.errors.list",
      MESSAGES
    )

    expect(error.message).toBe("module.errors.validation")
    expect(error.traceId).toBeUndefined()
  })

  it("keeps the readable network message instead of the caller fallback", () => {
    const error = normalizeDomainError(
      new TypeError("Failed to fetch"),
      "module.errors.list",
      MESSAGES
    )

    expect(error.status).toBeUndefined()
    expect(error.message).not.toBe("module.errors.list")
    expect(error.message.length).toBeGreaterThan(0)
  })

  it("keeps status, endpoint and cause from the original error", () => {
    const cause = axiosErrorWith(400, { Code: "VALIDATION_ERROR" })
    const error = normalizeDomainError(cause, "module.errors.list", MESSAGES)

    expect(error.status).toBe(400)
    expect(error.endpoint).toContain("/farms")
    expect(error.cause).toBe(cause)
  })

  it("passes an existing ApiRequestError through the same mapping", () => {
    const original = new ApiRequestError("VALIDATION_ERROR", "raw", 400, [], {
      traceId: "trace-3",
      endpoint: "POST /farms",
    })
    const error = normalizeDomainError(original, "module.errors.list", MESSAGES)

    expect(error.code).toBe("VALIDATION_ERROR")
    expect(error.message).toBe("module.errors.validation")
    expect(error.traceId).toBe("trace-3")
    expect(error.endpoint).toBe("POST /farms")
  })
})
