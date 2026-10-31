import { NextRequest, NextResponse } from "next/server"
import { APP_API_TARGET, APP_AUTH_USE_MOCK } from "@/config/env"
import { setAuthCookies } from "@/modules/auth/utils/auth-cookies"
import { findMockUser } from "@/modules/auth/mocks"
import { buildMockTokenBundle } from "@/modules/auth/utils/auth-mock"
import {
  handleBffNetworkError,
  mapUpstreamError,
  readUpstreamJson,
  requireApiTarget,
  toEnvelope,
  toErrorEnvelope,
} from "@/modules/auth/utils/auth-bff"

export const dynamic = "force-dynamic"

type LoginBody = {
  username?: string
  password?: string
}

/** Đúng hình dạng `POST /api/v1/auth/login` trả về (docs/api/api-auth.md). */
type UpstreamLogin = {
  accessToken?: string
  refreshToken?: string
  expiresAt?: string
  sessionId?: string
  roles?: string[]
}

export async function POST(request: NextRequest) {
  const host = request.headers.get("host")
  const body = (await request.json().catch(() => ({}))) as LoginBody

  const username = body.username?.trim() ?? ""
  const password = body.password ?? ""

  if (!username || !password) {
    return toErrorEnvelope(
      "VALIDATION",
      "Vui lòng nhập tên đăng nhập và mật khẩu",
      400
    )
  }

  return APP_AUTH_USE_MOCK
    ? handleMockLogin({ username, password }, host)
    : handleRealLogin({ username, password }, host)
}

async function handleMockLogin(
  body: { username: string; password: string },
  host: string | null
) {
  const user = findMockUser(body.username)
  if (!user || user.password !== body.password) {
    return toErrorEnvelope(
      "INVALID_CREDENTIALS",
      "Tên đăng nhập hoặc mật khẩu không đúng",
      401
    )
  }

  const bundle = await buildMockTokenBundle(user)

  const response = NextResponse.json(
    toEnvelope({
      expiresAt: bundle.expiresAt,
      sessionId: bundle.sessionId,
      roles: bundle.roles,
    })
  )

  setAuthCookies(response, bundle, host)
  return response
}

/** Backend đôi lúc rớt kết nối đầu tiên sau khi idle — thử lại đúng một lần. */
async function fetchUpstreamLogin(body: {
  username: string
  password: string
}): Promise<Response> {
  const payload = JSON.stringify(body)

  let lastError: unknown
  for (let attempt = 0; attempt < 2; attempt++) {
    try {
      return await fetch(`${APP_API_TARGET}/auth/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: payload,
      })
    } catch (err) {
      lastError = err
      if (attempt === 0) {
        await new Promise((resolve) => setTimeout(resolve, 250))
      }
    }
  }
  throw lastError
}

async function handleRealLogin(
  body: { username: string; password: string },
  host: string | null
) {
  if (!requireApiTarget("auth/login")) {
    return toErrorEnvelope("NETWORK_ERROR", "Không thể kết nối đến server", 502)
  }

  try {
    const upstream = await fetchUpstreamLogin(body)
    const raw = await readUpstreamJson(upstream)

    if (!upstream.ok) {
      const { code, message, status } = mapUpstreamError(raw, upstream.status)
      return toErrorEnvelope(code, message, status)
    }

    const data = (raw ?? {}) as UpstreamLogin

    if (!data.accessToken || !data.expiresAt) {
      console.error(
        "[auth/login] upstream 200 nhưng thiếu accessToken/expiresAt"
      )
      return toErrorEnvelope(
        "UPSTREAM_ERROR",
        "Máy chủ trả về dữ liệu không hợp lệ",
        502
      )
    }

    const response = NextResponse.json(
      toEnvelope({
        expiresAt: data.expiresAt,
        sessionId: data.sessionId ?? "",
        roles: data.roles ?? [],
      })
    )

    // Token không bao giờ đi vào body trả cho trình duyệt — chỉ nằm trong
    // cookie httpOnly, để script trên trang không đọc được.
    setAuthCookies(
      response,
      {
        accessToken: data.accessToken,
        refreshToken: data.refreshToken ?? null,
        sessionId: data.sessionId ?? null,
        expiresAt: data.expiresAt,
        roles: data.roles ?? [],
      },
      host
    )
    return response
  } catch (err) {
    return handleBffNetworkError("auth/login", err)
  }
}
