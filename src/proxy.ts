import { NextRequest, NextResponse } from "next/server"
import { readAuthClaims } from "@/lib/auth/auth-claims"
import { hasPortalAccess } from "@/config/portal-access"
import { isPublicAppPath } from "@/lib/auth/public-routes"
import {
  buildAuthenticatedLoginRedirectUrl,
  buildPortalOrigin,
  getPortalFromHost,
  getPortSuffix,
  getRootDomain,
  isSingleOriginHost,
} from "@/lib/auth/login-redirect"
import {
  AUTH_COOKIE_NAME,
  AUTH_STATE_KEY,
  REFRESH_COOKIE_NAME,
  SESSION_ID_COOKIE_NAME,
} from "./modules/auth/constants"

/** Route chỉ tồn tại dưới `src/app/dev/*`. */
const DEV_PORTAL_ONLY_PATH_PREFIXES = [
  "/monitoring",
  "/feature-flags",
  "/ui-kit",
] as const

function matchesPrefix(pathname: string, prefixes: readonly string[]): boolean {
  return prefixes.some(
    (prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`)
  )
}

function isDevPortalOnlyPath(pathname: string): boolean {
  return matchesPrefix(pathname, DEV_PORTAL_ONLY_PATH_PREFIXES)
}

const SKIP_PREFIXES = ["/_next", "/api", "/auth", "/images", "/scripts"]

/** Đuôi file tĩnh trong `public/`. Chỉ những đuôi này được bỏ qua cổng xác thực —
 *  không loại theo "có dấu chấm", vì slug hợp lệ như `/members/nguyen.van.a`
 *  cũng chứa dấu chấm và sẽ thoát khỏi proxy. */
const STATIC_FILE_EXTENSIONS = [
  ".ico",
  ".png",
  ".jpg",
  ".jpeg",
  ".gif",
  ".svg",
  ".webp",
  ".avif",
  ".css",
  ".js",
  ".map",
  ".json",
  ".txt",
  ".xml",
  ".webmanifest",
  ".woff",
  ".woff2",
  ".ttf",
  ".otf",
  ".eot",
  ".pdf",
  ".mp4",
  ".webm",
]

function isStaticAssetPath(pathname: string): boolean {
  const lower = pathname.toLowerCase()
  return STATIC_FILE_EXTENSIONS.some((ext) => lower.endsWith(ext))
}
const INTERNAL_PREFIXES = ["/app/", "/dev/"]

/** Public-folder assets and other non-route paths (e.g. `/scripts/theme-init.js`). */
function shouldBypassPortalGate(pathname: string): boolean {
  if (SKIP_PREFIXES.some((p) => pathname.startsWith(p))) return true
  if (isPublicAppPath(pathname)) return true
  return isStaticAssetPath(pathname)
}

export async function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl
  const host = request.headers.get("host") || ""

  // Điều hướng trường hợp đã đăng nhập cho trang login
  if (pathname.includes("/auth/login")) {
    const token = request.cookies.get(AUTH_COOKIE_NAME)?.value
    if (token) {
      const claims = readAuthClaims(
        token,
        request.cookies.get(AUTH_STATE_KEY)?.value
      )
      if (claims) {
        const targetUrl = buildAuthenticatedLoginRedirectUrl({
          roles: claims.roles,
          host,
          protocol: request.nextUrl.protocol,
          redirectParam: request.nextUrl.searchParams.get("redirect"),
        })
        if (targetUrl) {
          return NextResponse.redirect(targetUrl)
        }
      }
    }
    return NextResponse.next()
  }

  if (shouldBypassPortalGate(pathname)) {
    return NextResponse.next()
  }

  if (INTERNAL_PREFIXES.some((p) => pathname.startsWith(p))) {
    const clean = pathname.replace(/^\/(app|dev)/, "")
    return NextResponse.redirect(new URL(clean || "/", request.url))
  }

  const portal = getPortalFromHost(host)

  if (portal === "app" && isDevPortalOnlyPath(pathname)) {
    if (isSingleOriginHost(host)) {
      const target = new URL(`/dev${pathname}`, request.url)
      target.search = request.nextUrl.search
      return NextResponse.rewrite(target)
    }
    const origin = buildPortalOrigin(
      "dev",
      getRootDomain(host),
      request.nextUrl.protocol,
      getPortSuffix(host),
      host
    )
    const target = new URL(pathname, origin)
    target.search = request.nextUrl.search
    return NextResponse.redirect(target)
  }

  if (portal === "dev" && !isDevPortalOnlyPath(pathname)) {
    // Path chỉ tồn tại dưới `src/app/app/*`. Không có nhánh này thì proxy
    // rewrite thành `/dev/<path>` và trả 404.
    if (isSingleOriginHost(host)) {
      const target = new URL(`/app${pathname}`, request.url)
      target.search = request.nextUrl.search
      return NextResponse.rewrite(target)
    }
    const origin = buildPortalOrigin(
      "app",
      getRootDomain(host),
      request.nextUrl.protocol,
      getPortSuffix(host),
      host
    )
    const target = new URL(pathname, origin)
    target.search = request.nextUrl.search
    return NextResponse.redirect(target)
  }

  const prefix = `/${portal}`

  const token = request.cookies.get(AUTH_COOKIE_NAME)?.value
  const authState = request.cookies.get(AUTH_STATE_KEY)?.value

  // Nếu không có token và cũng không có auth_state -> chắc chắn chưa login
  if (!token && !authState) {
    const loginUrl = new URL("/auth/login", request.url)
    loginUrl.searchParams.set("redirect", pathname)
    return NextResponse.redirect(loginUrl)
  }

  if (token) {
    const claims = readAuthClaims(token, authState)

    // Nếu token bị lỗi/hết hạn, hoặc authState chưa có vai trò hợp lệ
    if (!claims) {
      // Nếu không có auth_state thì đá về login.
      // Còn nếu CÓ auth_state thì bỏ qua để cho client-side React Query tự gọi API bị lỗi 401 và kích hoạt luồng refresh token
      if (!authState) {
        const loginUrl = new URL("/auth/login", request.url)
        loginUrl.searchParams.set("redirect", pathname)
        const response = NextResponse.redirect(loginUrl)
        response.cookies.set(AUTH_COOKIE_NAME, "", { path: "/", maxAge: 0 })
        response.cookies.set(REFRESH_COOKIE_NAME, "", {
          path: "/api/auth",
          maxAge: 0,
        })
        response.cookies.set(AUTH_STATE_KEY, "", { path: "/", maxAge: 0 })
        response.cookies.set(SESSION_ID_COOKIE_NAME, "", {
          path: "/api/auth",
          maxAge: 0,
        })
        return response
      }
    } else {
      // Token hợp lệ, check quyền vào portal
      if (!hasPortalAccess(claims.roles, portal)) {
        const rootDomain = getRootDomain(host)
        const protocol = request.nextUrl.protocol
        const fallback =
          portal === "dev"
            ? `${protocol}//app.${rootDomain}`
            : `${protocol}//dev.${rootDomain}`
        return NextResponse.redirect(new URL(fallback))
      }
    }
  }

  return NextResponse.rewrite(new URL(`${prefix}${pathname}`, request.url))
}

export const config = {
  // Neo `/` sau mỗi tiền tố để không loại nhầm `/apiary`, `/authors`…
  // Không dùng `.*\\..*`: mẫu đó loại MỌI path chứa dấu chấm khỏi proxy,
  // nên `/members/nguyen.van.a` sẽ thoát hoàn toàn khỏi cổng xác thực.
  // File tĩnh được lọc trong `shouldBypassPortalGate` bằng danh sách đuôi.
  matcher: ["/((?!api/|_next/static/|_next/image/|favicon\\.ico$).*)"],
}
