"use client"

import { useState, type ReactNode } from "react"

import { QueryErrorState, ScreenQueryError } from "@/components/feedback"
import { Button } from "@/components/ui/button"
import {
  ApiRequestError,
  MAINTENANCE_ERROR_CODE,
  NETWORK_ERROR_CODE,
  type ApiErrorKind,
} from "@/lib/api/handle-api"

const TRACE_ID = "00-4bf92f3577b34da6a3ce929d0e0e4736-00f067aa0ba902b7-00"

/** Lỗi giả lập để xem giao diện — không đến từ API thật. */
const SAMPLES: Record<ApiErrorKind, { label: string; error: unknown }> = {
  server: {
    label: "500 · Máy chủ",
    error: new ApiRequestError(
      "INTERNAL_ERROR",
      'Npgsql.PostgresException: 42P01: relation "teams" does not exist',
      500,
      [],
      { traceId: TRACE_ID, endpoint: "GET /api/proxy/teams" }
    ),
  },
  network: {
    label: "Mất mạng",
    error: new ApiRequestError(
      NETWORK_ERROR_CODE,
      "Không kết nối được máy chủ. Vui lòng kiểm tra mạng rồi thử lại.",
      undefined,
      [],
      { endpoint: "GET /api/proxy/users" }
    ),
  },
  forbidden: {
    label: "403 · Không có quyền",
    error: new ApiRequestError(
      "FORBIDDEN",
      "You do not have permission to access this resource",
      403,
      [],
      { traceId: TRACE_ID, endpoint: "GET /api/proxy/users" }
    ),
  },
  "not-found": {
    label: "404 · Không tìm thấy",
    error: new ApiRequestError("USER_NOT_FOUND", "Resource not found", 404, [], {
      traceId: TRACE_ID,
      endpoint: "GET /api/proxy/users/7c1e",
    }),
  },
  "rate-limited": {
    label: "429 · Quá nhanh",
    error: new ApiRequestError(
      "Common.Error.TooManyRequests",
      "Quá nhiều yêu cầu. Vui lòng thử lại sau.",
      429,
      [],
      { endpoint: "GET /api/proxy/projects" }
    ),
  },
  maintenance: {
    label: "503 · Bảo trì",
    error: new ApiRequestError(MAINTENANCE_ERROR_CODE, "Scheduled maintenance", 503, [], {
      traceId: TRACE_ID,
      endpoint: "GET /api/proxy/organizations",
    }),
  },
  client: {
    label: "400 · Yêu cầu sai",
    error: new ApiRequestError("VALIDATION_ERROR", "state must be between 0 and 3", 400, [], {
      traceId: TRACE_ID,
      endpoint: "GET /api/proxy/projects?state=9",
    }),
  },
  unknown: {
    label: "Bug JS",
    error: new TypeError("Cannot read properties of undefined (reading 'map')"),
  },
}

const KINDS = Object.keys(SAMPLES) as ApiErrorKind[]

export function QueryErrorStateShowcase() {
  const [kind, setKind] = useState<ApiErrorKind>("server")
  const { error } = SAMPLES[kind]

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap gap-2" role="tablist" aria-label="Loại lỗi">
        {KINDS.map((key) => (
          <Button
            key={key}
            role="tab"
            aria-selected={key === kind}
            size="lg"
            variant={key === kind ? "default" : "outline"}
            onClick={() => setKind(key)}
          >
            {SAMPLES[key].label}
          </Button>
        ))}
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <ShowcasePanel title="Người dùng thật (production)">
          <QueryErrorState error={error} hideTechnicalDetails />
        </ShowcasePanel>
        <ShowcasePanel title="Dev / staging">
          <QueryErrorState error={error} />
        </ShowcasePanel>
      </div>

      <ShowcasePanel title="ScreenQueryError — chặn cả màn nhưng giữ tiêu đề trang">
        <div className="h-[34rem] overflow-hidden rounded-md">
          <ScreenQueryError
            title="Người dùng"
            description="Danh sách người dùng, phân quyền theo nhóm và vai trò."
            error={error}
            hideTechnicalDetails
          />
        </div>
      </ShowcasePanel>
    </div>
  )
}

function ShowcasePanel({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="rounded-lg border bg-card">
      <h2 className="border-b px-4 py-2.5 text-sm font-medium tracking-tight">{title}</h2>
      <div className="px-3 py-4">{children}</div>
    </section>
  )
}
